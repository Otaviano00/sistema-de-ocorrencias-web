import {provideHttpClient} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {API_URL} from '../tokens/api-url.token';
import {MonitoramentosApiService} from './monitoramentos-api.service';

describe('MonitoramentosApiService', () => {
  let service: MonitoramentosApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {provide: API_URL, useValue: 'http://api.test'},
      ],
    });
    service = TestBed.inject(MonitoramentosApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists the authenticated user monitorings', () => {
    service.list().subscribe();

    const request = http.expectOne('http://api.test/monitorings');
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('creates a monitoring with region and category', () => {
    service.create({regionId: 1, categoryId: 2}).subscribe();

    const request = http.expectOne('http://api.test/monitorings');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({regionId: 1, categoryId: 2});
    request.flush({id: 3, regionId: 1, categoryId: 2, isActive: true});
  });

  it('cancels an authenticated user monitoring', () => {
    service.cancel(3).subscribe();
    const request = http.expectOne('http://api.test/monitorings/3');
    expect(request.request.method).toBe('DELETE');
    request.flush({id: 3, regionId: 1, categoryId: null, isActive: false});
  });

  it('gets one authenticated user monitoring', () => {
    service.getById(3).subscribe();

    const request = http.expectOne('http://api.test/monitorings/3');
    expect(request.request.method).toBe('GET');
    request.flush({id: 3, regionId: 1, categoryId: null, isActive: true});
  });
});
