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

  it('creates an occurrence with its photo as multipart form data', () => {
    const image = new File(['png'], 'buraco.png', {type: 'image/png'});

    service
      .create({
        title: 'Buraco na via',
        description: 'Próximo ao semáforo.',
        latitude: -15.763,
        longitude: -47.878,
        categoryId: 2,
        image,
      })
      .subscribe();

    const request = http.expectOne('http://api.test/occurrences');
    expect(request.request.method).toBe('POST');
    const body = request.request.body as FormData;
    expect(body).toBeInstanceOf(FormData);
    expect(body.get('title')).toBe('Buraco na via');
    expect(body.get('description')).toBe('Próximo ao semáforo.');
    expect(body.get('latitude')).toBe('-15.763');
    expect(body.get('longitude')).toBe('-47.878');
    expect(body.get('categoryId')).toBe('2');
    const sent = body.get('image') as File;
    expect(sent).toBeInstanceOf(File);
    expect(sent.name).toBe('buraco.png');
    expect(sent.type).toBe('image/png');
    request.flush({id: 9, status: 'PENDING'});
  });

  it('builds the public photo URL of an occurrence without requesting it', () => {
    expect(service.coverUrl(9)).toBe('http://api.test/occurrences/9/cover');
    http.expectNone(() => true);
  });
});
