import {provideHttpClient} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {API_URL} from '../tokens/api-url.token';
import {EstatisticasApiService} from './estatisticas-api.service';

describe('EstatisticasApiService', () => {
  let service: EstatisticasApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {provide: API_URL, useValue: 'https://api.example.test'},
      ],
    });
    service = TestBed.inject(EstatisticasApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests statistics with the selected filters', () => {
    service
      .getStatistics({
        from: '2026-11-01',
        to: '2026-11-30',
        regionId: 7,
        status: 'PENDING',
      })
      .subscribe();

    const request = http.expectOne(
      request =>
        request.url === 'https://api.example.test/occurrences/statistics' &&
        request.params.get('from') === '2026-11-01' &&
        request.params.get('to') === '2026-11-30' &&
        request.params.get('regionId') === '7' &&
        request.params.get('status') === 'PENDING',
    );
    expect(request.request.method).toBe('GET');
    request.flush({
      summary: {total: 0, pending: 0, concluded: 0, completionRate: 0},
      evolution: [],
      categories: [],
      regions: [],
    });
  });

  it('downloads the statistics PDF with the selected filters as a blob', () => {
    const pdf = new Blob(['%PDF-1.3'], {type: 'application/pdf'});
    let result: Blob | undefined;

    service
      .exportPdf({
        from: '2026-11-01',
        to: '2026-11-30',
        regionId: 7,
        status: 'CONCLUDED',
      })
      .subscribe(value => (result = value));

    const request = http.expectOne(
      request =>
        request.url ===
          'https://api.example.test/occurrences/statistics/pdf' &&
        request.params.get('from') === '2026-11-01' &&
        request.params.get('to') === '2026-11-30' &&
        request.params.get('regionId') === '7' &&
        request.params.get('status') === 'CONCLUDED',
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.responseType).toBe('blob');
    request.flush(pdf);
    expect(result).toBe(pdf);
  });

  it('downloads the unfiltered statistics PDF without query params', () => {
    service.exportPdf().subscribe();

    const request = http.expectOne(
      'https://api.example.test/occurrences/statistics/pdf',
    );
    expect(request.request.params.keys()).toEqual([]);
    expect(request.request.responseType).toBe('blob');
    request.flush(new Blob(['%PDF-1.3'], {type: 'application/pdf'}));
  });

  it('omits empty filters', () => {
    service.getStatistics().subscribe();

    const request = http.expectOne(
      'https://api.example.test/occurrences/statistics',
    );
    expect(request.request.params.keys()).toEqual([]);
    request.flush({
      summary: {total: 0, pending: 0, concluded: 0, completionRate: 0},
      evolution: [],
      categories: [],
      regions: [],
    });
  });
});
