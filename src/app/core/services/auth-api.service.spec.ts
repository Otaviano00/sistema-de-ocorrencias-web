import {provideHttpClient} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {API_URL} from '../tokens/api-url.token';
import {AuthApiService} from './auth-api.service';

describe('AuthApiService', () => {
  let service: AuthApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {provide: API_URL, useValue: 'http://api.test'},
      ],
    });
    service = TestBed.inject(AuthApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('logs in with email and password', () => {
    service.login({email: 'ana@example.com', password: 'senha123'}).subscribe();
    const request = http.expectOne('http://api.test/auth/login');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      email: 'ana@example.com',
      password: 'senha123',
    });
    request.flush({accessToken: 'jwt'});
  });

  it('registers the name, email and password', () => {
    service
      .register({
        name: 'Ana Silva',
        email: 'ana@example.com',
        password: 'senha123',
      })
      .subscribe();
    const request = http.expectOne('http://api.test/auth/register');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      name: 'Ana Silva',
      email: 'ana@example.com',
      password: 'senha123',
    });
    request.flush({
      accessToken: 'jwt',
      user: {
        id: 1,
        name: 'Ana Silva',
        email: 'ana@example.com',
        role: 'CITIZEN',
      },
    });
  });
});
