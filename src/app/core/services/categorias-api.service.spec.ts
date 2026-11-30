import {provideHttpClient} from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {API_URL} from '../tokens/api-url.token';
import {CategoriasApiService} from './categorias-api.service';

describe('CategoriasApiService', () => {
  let service: CategoriasApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {provide: API_URL, useValue: 'https://api.example.test'},
      ],
    });
    service = TestBed.inject(CategoriasApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists categories from the public endpoint', () => {
    const categories = [{id: 1, name: 'Iluminação', isActive: true}];
    service.list().subscribe(result => expect(result).toEqual(categories));

    const request = http.expectOne('https://api.example.test/categories');
    expect(request.request.method).toBe('GET');
    request.flush(categories);
  });

  it('creates an active category through the authenticated endpoint', () => {
    service.create(' Iluminação ').subscribe();

    const request = http.expectOne('https://api.example.test/categories');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({name: 'Iluminação'});
    request.flush({id: 1, name: 'Iluminação', isActive: true});
  });

  it('changes category availability through its label action', () => {
    service.setActive(7, false).subscribe();

    const request = http.expectOne('https://api.example.test/categories/7');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({isActive: false});
    request.flush({id: 7, name: 'Drenagem', isActive: false});
  });

  it('updates a category by id', () => {
    service.update(7, ' Drenagem ').subscribe();

    const request = http.expectOne('https://api.example.test/categories/7');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({name: 'Drenagem'});
    request.flush({id: 7, name: 'Drenagem', isActive: false});
  });

  it('lists only active categories from the active endpoint', () => {
    const categories = [
      {id: 1, name: 'Drenagem', isActive: true},
      {id: 2, name: 'Iluminação', isActive: true},
    ];
    let result: unknown;
    service.listActive().subscribe(value => {
      result = value;
    });

    const request = http.expectOne(
      'https://api.example.test/categories/active',
    );
    expect(request.request.method).toBe('GET');
    request.flush(categories);
    expect(result).toEqual(categories);
  });

  it('emits an empty list when there is no active category', () => {
    let result: unknown;
    service.listActive().subscribe(value => {
      result = value;
    });

    http.expectOne('https://api.example.test/categories/active').flush([]);
    expect(result).toEqual([]);
  });

  it('propagates HTTP errors when listing active categories', () => {
    let status: number | undefined;
    service.listActive().subscribe({
      error: (error: {status: number}) => {
        status = error.status;
      },
    });

    http
      .expectOne('https://api.example.test/categories/active')
      .flush(null, {status: 401, statusText: 'Unauthorized'});
    expect(status).toBe(401);
  });
});
