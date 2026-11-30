import {HttpErrorResponse, provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {of, Subject, throwError} from 'rxjs';
import {EstatisticasApiService} from '../../core/services/estatisticas-api.service';
import {RegioesApiService} from '../../core/services/regioes-api.service';
import {API_URL} from '../../core/tokens/api-url.token';
import {EstatisticasPageComponent} from './estatisticas.component';

describe('EstatisticasPageComponent', () => {
  let fixture: ComponentFixture<EstatisticasPageComponent>;
  let component: EstatisticasPageComponent;
  const statisticsApi = {getStatistics: vi.fn(), exportPdf: vi.fn()};
  const regionsApi = {list: vi.fn()};
  const createObjectURL = vi.fn();
  const revokeObjectURL = vi.fn();
  let anchorClick: ReturnType<typeof vi.spyOn>;

  const statistics = {
    summary: {total: 0, pending: 0, concluded: 0, completionRate: 0},
    evolution: [],
    categories: [],
    regions: [],
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    statisticsApi.getStatistics.mockReturnValue(of(statistics));
    regionsApi.list.mockReturnValue(of([]));
    createObjectURL.mockReturnValue('blob:estatisticas');
    vi.stubGlobal(
      'URL',
      Object.assign(URL, {createObjectURL, revokeObjectURL}),
    );
    anchorClick = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);

    await TestBed.configureTestingModule({
      imports: [EstatisticasPageComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {provide: API_URL, useValue: 'http://api.test'},
        {provide: EstatisticasApiService, useValue: statisticsApi},
        {provide: RegioesApiService, useValue: regionsApi},
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EstatisticasPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    anchorClick.mockRestore();
    vi.unstubAllGlobals();
  });

  function exportButton(): HTMLButtonElement | undefined {
    return Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    ).find(button => button.textContent?.includes('PDF'));
  }

  it('baixa o PDF das estatísticas com os filtros aplicados', () => {
    const pdf = new Blob(['%PDF-1.3'], {type: 'application/pdf'});
    statisticsApi.exportPdf.mockReturnValue(of(pdf));
    const filters = {from: '2026-11-01', to: '2026-11-30', regionId: 4};
    component.loadStatistics(filters);
    fixture.detectChanges();

    exportButton()?.click();
    fixture.detectChanges();

    expect(statisticsApi.exportPdf).toHaveBeenCalledExactlyOnceWith(filters);
    expect(createObjectURL).toHaveBeenCalledExactlyOnceWith(pdf);
    expect(anchorClick).toHaveBeenCalledOnce();
    const anchor = anchorClick.mock.contexts[0] as HTMLAnchorElement;
    expect(anchor.download).toBe('estatisticas.pdf');
    expect(anchor.href).toBe('blob:estatisticas');
    expect(revokeObjectURL).toHaveBeenCalledExactlyOnceWith(
      'blob:estatisticas',
    );
    expect(exportButton()?.disabled).toBe(false);
  });

  it('bloqueia nova exportação enquanto o PDF é gerado', () => {
    statisticsApi.exportPdf.mockReturnValue(new Subject<Blob>());

    exportButton()?.click();
    fixture.detectChanges();

    expect(exportButton()?.disabled).toBe(true);
    expect(exportButton()?.textContent?.trim()).toBe('Gerando PDF...');

    component.exportPdf();
    expect(statisticsApi.exportPdf).toHaveBeenCalledExactlyOnceWith({});
  });

  it('informa a falha e não baixa nada quando a exportação falha', () => {
    statisticsApi.exportPdf.mockReturnValue(
      throwError(() => new HttpErrorResponse({status: 500})),
    );

    exportButton()?.click();
    fixture.detectChanges();

    const alert = (fixture.nativeElement as HTMLElement).querySelector(
      '#exportar-pdf-erro',
    );
    expect(alert?.getAttribute('role')).toBe('alert');
    expect(alert?.textContent?.trim()).toBe(
      'Não foi possível exportar o PDF. Tente novamente.',
    );
    expect(createObjectURL).not.toHaveBeenCalled();
    expect(anchorClick).not.toHaveBeenCalled();
    expect(exportButton()?.disabled).toBe(false);
  });
});
