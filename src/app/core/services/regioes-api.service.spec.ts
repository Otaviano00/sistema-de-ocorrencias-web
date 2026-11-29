import {provideHttpClient} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {API_URL} from '../tokens/api-url.token';
import {RegioesApiService} from './regioes-api.service';

describe('RegioesApiService', () => {
  let service: RegioesApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {provide: API_URL, useValue: 'http://api.test'},
      ],
    });
    service = TestBed.inject(RegioesApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('searches recognized regions with the encoded query', () => {
    service.search('Asa Norte').subscribe();
    const request = http.expectOne(
      'http://api.test/regions/search?q=Asa%20Norte',
    );
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('activates and deactivates a region', () => {
    service
      .activate({
        providerId: '123',
        name: 'Asa Norte',
        municipality: 'Brasília',
        state: 'Distrito Federal',
      })
      .subscribe();
    http.expectOne('http://api.test/regions').flush({id: 1});

    service.deactivate(1).subscribe();
    const request = http.expectOne('http://api.test/regions/1');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({isActive: false});
    request.flush({id: 1, isActive: false});
  });

  it.each(['deactivate', 'reactivate'] as const)(
    'updates region activity using %s',
    action => {
      service[action](1).subscribe();
      const request = http.expectOne('http://api.test/regions/1');
      expect(request.request.body).toEqual({isActive: action === 'reactivate'});
      request.flush({id: 1, isActive: action === 'reactivate'});
    },
  );

  describe('verifyCoordinates', () => {
    const coordinates = {latitude: -15.7633, longitude: -47.8706};
    const location = {
      neighborhood: 'Asa Norte',
      municipality: 'Brasília',
      state: 'Distrito Federal',
      displayAddress: 'Asa Norte, Brasília - DF',
    };

    it('posts coordinates and emits the allowed result', () => {
      const allowed = {
        allowed: true,
        region: {
          id: 1,
          providerId: '123',
          name: 'Asa Norte',
          municipality: 'Brasília',
          state: 'Distrito Federal',
          isActive: true,
        },
        location,
      };
      let result: unknown;
      service
        .verifyCoordinates(coordinates)
        .subscribe(value => (result = value));
      const request = http.expectOne('http://api.test/regions/check');
      expect(request.request.method).toBe('POST');
      expect(request.request.body).toEqual(coordinates);
      request.flush(allowed);
      expect(result).toEqual(allowed);
    });

    it('emits a blocked result unchanged', () => {
      const blocked = {
        allowed: false,
        reason: 'REGION_NOT_ATTENDED',
        message: 'Não atendida.',
        location,
      };
      let result: unknown;
      service
        .verifyCoordinates(coordinates)
        .subscribe(value => (result = value));
      http.expectOne('http://api.test/regions/check').flush(blocked);
      expect(result).toEqual(blocked);
    });

    it('propagates HTTP errors', () => {
      let status: number | undefined;
      service
        .verifyCoordinates(coordinates)
        .subscribe({error: error => (status = error.status)});
      http
        .expectOne('http://api.test/regions/check')
        .flush(null, {status: 503, statusText: 'Service Unavailable'});
      expect(status).toBe(503);
    });
  });
});
