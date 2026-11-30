import {provideHttpClient} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {API_URL} from '../tokens/api-url.token';
import {RegistroOcorrenciaApiService} from './registro-ocorrencia-api.service';

describe('RegistroOcorrenciaApiService', () => {
  let service: RegistroOcorrenciaApiService;
  let http: HttpTestingController;

  const payload = {latitude: -15.7633, longitude: -47.8706, categoryId: 3};

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {provide: API_URL, useValue: '/api'},
      ],
    });
    service = TestBed.inject(RegistroOcorrenciaApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('posts the registration data to the preflight endpoint and emits the result', () => {
    const preflight = {
      allowed: true,
      region: {
        id: 1,
        providerId: '123',
        name: 'Asa Norte',
        municipality: 'Brasília',
        state: 'Distrito Federal',
        isActive: true,
      },
      category: {id: 3, name: 'Drenagem', isActive: true},
      location: {
        neighborhood: 'Asa Norte',
        municipality: 'Brasília',
        state: 'Distrito Federal',
        displayAddress: 'Asa Norte, Brasília - DF',
      },
    };
    let result: unknown;

    service.preflight(payload).subscribe(value => {
      result = value;
    });

    const request = http.expectOne('/api/occurrence-registration/preflight');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      latitude: -15.7633,
      longitude: -47.8706,
      categoryId: 3,
    });
    request.flush(preflight);
    expect(result).toEqual(preflight);
  });

  it('propagates HTTP errors from the preflight', () => {
    let status: number | undefined;

    service.preflight(payload).subscribe({
      error: (error: {status: number}) => {
        status = error.status;
      },
    });

    http
      .expectOne('/api/occurrence-registration/preflight')
      .flush(
        {message: 'A categoria selecionada não está ativa.'},
        {status: 400, statusText: 'Bad Request'},
      );
    expect(status).toBe(400);
  });
});
