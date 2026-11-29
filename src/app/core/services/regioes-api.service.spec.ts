import {provideHttpClient} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {RegioesApiService} from './regioes-api.service';

describe('RegioesApiService', () => {
  let service: RegioesApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RegioesApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('searches recognized regions with the encoded query', () => {
    service.search('Asa Norte').subscribe();
    const request = http.expectOne('/api/regions/search?q=Asa%20Norte');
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
    http.expectOne('/api/regions').flush({id: 1});

    service.deactivate(1).subscribe();
    const request = http.expectOne('/api/regions/1');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({isActive: false});
    request.flush({id: 1, isActive: false});
  });

  describe('verifyCoordinates', () => {
    const coordinates = {latitude: -15.7633, longitude: -47.8706};
    const location = {
      neighborhood: 'Asa Norte',
      municipality: 'Brasília',
      state: 'Distrito Federal',
      displayAddress: 'Asa Norte, Brasília - DF',
    };

    it('posts the coordinates to the check endpoint and emits the allowed result', () => {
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

      service.verifyCoordinates(coordinates).subscribe(value => {
        result = value;
      });

      const request = http.expectOne('/api/regions/check');
      expect(request.request.method).toBe('POST');
      expect(request.request.body).toEqual({
        latitude: -15.7633,
        longitude: -47.8706,
      });
      request.flush(allowed);
      expect(result).toEqual(allowed);
    });

    it('emits the blocked result with reason and message unchanged', () => {
      const blocked = {
        allowed: false,
        reason: 'REGION_NOT_ATTENDED',
        message: 'O bairro não está atendido ou a região está inativa.',
        location,
      };
      let result: unknown;

      service.verifyCoordinates(coordinates).subscribe(value => {
        result = value;
      });

      http.expectOne('/api/regions/check').flush(blocked);
      expect(result).toEqual(blocked);
    });

    it('propagates HTTP errors to the subscriber', () => {
      let status: number | undefined;

      service.verifyCoordinates(coordinates).subscribe({
        error: (error: {status: number}) => {
          status = error.status;
        },
      });

      http
        .expectOne('/api/regions/check')
        .flush(null, {status: 503, statusText: 'Service Unavailable'});
      expect(status).toBe(503);
    });
  });
});
