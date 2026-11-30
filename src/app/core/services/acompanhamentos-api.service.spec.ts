import {provideHttpClient} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {API_URL} from '../tokens/api-url.token';
import {AcompanhamentosApiService} from './acompanhamentos-api.service';

describe('AcompanhamentosApiService', () => {
  let service: AcompanhamentosApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {provide: API_URL, useValue: 'https://api.test'},
      ],
    });
    service = TestBed.inject(AcompanhamentosApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists real occurrence follow-ups', () => {
    service.list().subscribe();
    expect(
      http.expectOne('https://api.test/occurrence-follow-ups').request.method,
    ).toBe('GET');
  });

  it('follows and cancels an occurrence', () => {
    service.follow(7).subscribe();
    const follow = http.expectOne('https://api.test/occurrence-follow-ups/7');
    expect(follow.request.method).toBe('POST');
    follow.flush({});

    service.cancel(7).subscribe();
    const cancel = http.expectOne('https://api.test/occurrence-follow-ups/7');
    expect(cancel.request.method).toBe('DELETE');
    cancel.flush({});
  });
});
