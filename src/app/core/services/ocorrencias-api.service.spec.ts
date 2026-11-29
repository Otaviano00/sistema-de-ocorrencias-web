import {provideHttpClient} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {API_URL} from '../tokens/api-url.token';
import {OcorrenciasApiService} from './ocorrencias-api.service';

describe('OcorrenciasApiService', () => {
  let service: OcorrenciasApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {provide: API_URL, useValue: 'http://api.test'},
      ],
    });
    service = TestBed.inject(OcorrenciasApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists occurrence markers from the configured API', () => {
    const occurrences = [
      {id: 9, latitude: -15.763, longitude: -47.878, status: 'PENDING'},
    ];
    let result: unknown;

    service.list().subscribe(value => (result = value));

    const request = http.expectOne('http://api.test/occurrences');
    expect(request.request.method).toBe('GET');
    request.flush(occurrences);
    expect(result).toEqual(occurrences);
  });

  it('gets occurrence details', () => {
    const detail = {
      id: 9,
      description: 'Buraco na via',
      category: 'Vias',
      region: 'Asa Norte',
      latitude: -15.763,
      longitude: -47.878,
      status: 'PENDING',
      cover: null,
    };
    let result: unknown;

    service.getById(9).subscribe(value => (result = value));

    const request = http.expectOne('http://api.test/occurrences/9');
    expect(request.request.method).toBe('GET');
    request.flush(detail);
    expect(result).toEqual(detail);
  });

  it.each(['validate', 'conclude'] as const)(
    '%s an occurrence without a body',
    action => {
      service[action](9).subscribe();

      const request = http.expectOne(`http://api.test/occurrences/9/${action}`);
      expect(request.request.method).toBe('PATCH');
      expect(request.request.body).toEqual({});
      request.flush({
        id: 9,
        status: action === 'conclude' ? 'CONCLUDED' : 'PENDING',
      });
    },
  );

  it('creates an occurrence without an idempotency key', () => {
    const payload = {
      title: 'Buraco na via',
      description: 'Próximo ao semáforo.',
      latitude: -15.763,
      longitude: -47.878,
      categoryId: 2,
    };

    service.create(payload).subscribe();

    const request = http.expectOne('http://api.test/occurrences');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(payload);
    expect(request.request.headers.has('Idempotency-Key')).toBe(false);
    request.flush({id: 9, status: 'PENDING'});
  });
});
