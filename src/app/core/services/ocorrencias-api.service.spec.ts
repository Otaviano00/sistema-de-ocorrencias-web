import {provideHttpClient} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {OcorrenciasApiService} from './ocorrencias-api.service';

describe('OcorrenciasApiService', () => {
  let service: OcorrenciasApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OcorrenciasApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('creates an occurrence without an idempotency key', () => {
    const payload = {
      title: 'Buraco na via',
      description: 'Próximo ao semáforo.',
      latitude: -15.763,
      longitude: -47.878,
      categoryId: 2,
    };
    const created = {id: 9, status: 'PENDING'};
    let result: unknown;

    service.create(payload).subscribe(value => {
      result = value;
    });

    const request = http.expectOne('/api/occurrences');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(payload);
    expect(request.request.headers.has('Idempotency-Key')).toBe(false);
    request.flush(created);
    expect(result).toEqual(created);
  });
});
