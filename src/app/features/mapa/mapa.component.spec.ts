import {provideHttpClient} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {
  Router,
  provideRouter,
  withComponentInputBinding,
} from '@angular/router';
import {RouterTestingHarness} from '@angular/router/testing';
import {API_URL} from '../../core/tokens/api-url.token';
import {MAPA_ROUTES} from './mapa.routes';
import {OccurrenceDetail} from './occurrences.service';

const apiUrl = 'https://api.example.test';
const url = `${apiUrl}/occurrences`;
const point = {
  id: 248,
  latitude: -15.7472,
  longitude: -47.8821,
  status: 'PENDING',
} as const;
const detail: OccurrenceDetail = {
  ...point,
  description: 'Buraco próximo à faixa de pedestres.',
  category: 'Calçadas e vias',
  region: 'Asa Norte',
  cover: null,
};

describe('Mapa de ocorrências', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [{path: 'mapa', children: MAPA_ROUTES}],
          withComponentInputBinding(),
        ),
        provideHttpClient(),
        provideHttpClientTesting(),
        {provide: API_URL, useValue: apiUrl},
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.unstubAllGlobals();
  });

  it('abre o detalhe ao clicar no marcador e mantém a mesma instância do mapa', async () => {
    const harness = await RouterTestingHarness.create('/mapa');
    http.expectOne(url).flush([point]);
    harness.detectChanges();

    const page = harness.routeNativeElement!;
    expect(page.textContent).toContain('Selecione um marcador');
    const map = page.querySelector('.leaflet-container');
    expect(
      map?.querySelector('.leaflet-control-attribution')?.textContent,
    ).toContain('OpenStreetMap');

    const marker = page.querySelector<HTMLElement>('.leaflet-marker-icon')!;
    expect(marker.getAttribute('aria-label')).toBe(
      'Ocorrência #248 · Pendente',
    );
    marker.click();
    await harness.fixture.whenStable();

    http.expectOne(`${url}/248`).flush(detail);
    harness.detectChanges();

    expect(TestBed.inject(Router).url).toBe('/mapa/248');
    expect(
      harness.routeNativeElement?.querySelector('.leaflet-container'),
    ).toBe(map);
    expect(marker.getAttribute('aria-pressed')).toBe('true');
    expect(page.querySelector('app-occurrence-detail')?.textContent).toContain(
      detail.description,
    );

    const menuButton = page.querySelector<HTMLButtonElement>(
      'button[aria-controls="mobile-navigation"]',
    )!;
    menuButton.click();
    harness.detectChanges();
    expect(menuButton.getAttribute('aria-expanded')).toBe('true');

    page
      .querySelector<HTMLAnchorElement>(
        '#mobile-navigation app-sidebar a[href="/mapa"]',
      )!
      .click();
    await harness.fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/mapa');
    expect(menuButton.getAttribute('aria-expanded')).toBe('false');
    expect(
      harness.routeNativeElement?.querySelector('.leaflet-container'),
    ).toBe(map);
    expect(marker.getAttribute('aria-pressed')).toBe('false');
    expect(page.querySelector('app-occurrence-detail')).toBeNull();
  });

  it('fecha o painel compacto e mantém o mapa ao voltar à rota sem seleção', async () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const harness = await RouterTestingHarness.create('/mapa/248');
    http.expectOne(url).flush([point]);
    http.expectOne(`${url}/248`).flush(detail);
    harness.detectChanges();

    const page = harness.routeNativeElement!;
    const map = page.querySelector('.leaflet-container');
    const dialog = page.querySelector<HTMLDialogElement>(
      'dialog[aria-labelledby="map-detail-title"]',
    )!;
    expect(dialog.open).toBe(true);
    expect(dialog.textContent).toContain(detail.description);

    dialog.querySelector('button')!.click();
    await harness.fixture.whenStable();

    expect(dialog.open).toBe(false);
    expect(TestBed.inject(Router).url).toBe('/mapa');
    expect(page.querySelector('.leaflet-container')).toBe(map);
  });

  it('carrega o detalhe de um link direto e cancela a consulta ao trocar de seleção', async () => {
    const harness = await RouterTestingHarness.create('/mapa/0248');
    http.expectOne(url).flush([point]);
    const pendingDetail = http.expectOne(`${url}/248`);

    await harness.navigateByUrl('/mapa/249');
    expect(pendingDetail.cancelled).toBe(true);
    http
      .expectOne(`${url}/249`)
      .flush({}, {status: 404, statusText: 'Not Found'});
    harness.detectChanges();

    expect(harness.routeNativeElement?.textContent).toContain(
      'Ocorrência não encontrada.',
    );
    expect(
      harness.routeNativeElement?.querySelector('app-occurrence-detail'),
    ).toBeNull();
  });
});
