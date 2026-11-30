import {CommonModule} from '@angular/common';
import {Component, OnInit, inject, signal} from '@angular/core';
import {
  EstatisticasApiService,
  OccurrenceStatistics,
  OccurrenceStatisticsFilters,
} from '../../core/services/estatisticas-api.service';
import {
  ManagedRegion,
  RegioesApiService,
} from '../../core/services/regioes-api.service';
import {SidebarComponent} from '../../shared/components/sidebar/sidebar.component';
import {AppHeaderComponent} from '../../shared/components/app-header/app-header.component';
import {apiErrorMessage} from '../../core/http/api-error';
import {FiltersBarComponent} from './components/filters-bar/filters-bar.component';
import {MetricsCardsComponent} from './components/metrics-cards/metrics-cards.component';
import {EvolutionChartComponent} from './components/evolution-chart/evolution-chart.component';
import {CategoryBreakdownComponent} from './components/category-breakdown/category-breakdown.component';
import {RegionDistributionComponent} from './components/region-distribution/region-distribution.component';

@Component({
  selector: 'app-estatisticas-page',
  imports: [
    CommonModule,
    SidebarComponent,
    FiltersBarComponent,
    MetricsCardsComponent,
    EvolutionChartComponent,
    CategoryBreakdownComponent,
    RegionDistributionComponent,
    AppHeaderComponent,
  ],
  template: `
    <div
      class="flex min-h-dvh bg-gray-50 text-slate-800 lg:h-dvh lg:overflow-hidden"
    >
      <!-- Menu Lateral Global -->
      <app-sidebar
        activeItem="estatisticas"
        class="hidden w-64 shrink-0 lg:block"
      />

      <!-- Conteúdo Principal -->
      <div class="flex-1 flex flex-col min-w-0 lg:overflow-y-auto">
        <!-- Header Superior -->
        <app-header
          activeItem="estatisticas"
          context="Transparência e estatísticas"
        />

        <!-- Corpo da Página -->
        <main
          class="mx-auto flex w-full max-w-7xl flex-1 flex-col p-3 sm:p-6 lg:p-8"
        >
          <!-- Título da Seção -->
          <div
            class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
          >
            <div>
              <span
                class="text-xs font-semibold text-emerald-700 uppercase tracking-wider"
                >Transparência em números</span
              >
              <h1 class="text-2xl font-bold text-slate-900">
                Uma visão de como a cidade está.
              </h1>
              <p class="text-xs text-gray-500 mt-1">
                Distribuição e evolução das ocorrências registradas na
                plataforma
              </p>
            </div>
            <div class="flex flex-col items-start gap-1 sm:items-end">
              <button
                type="button"
                [disabled]="exportingPdf()"
                [attr.aria-busy]="exportingPdf()"
                (click)="exportPdf()"
                class="min-h-11 rounded-lg border border-emerald-700 px-4 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
              >
                {{ exportingPdf() ? 'Gerando PDF...' : 'Exportar PDF' }}
              </button>
              @if (exportError()) {
                <p
                  id="exportar-pdf-erro"
                  role="alert"
                  class="text-xs text-red-600"
                >
                  {{ exportError() }}
                </p>
              }
            </div>
          </div>

          <!-- Barra de Filtros -->
          <app-filters-bar
            [regions]="regions()"
            [loading]="loading()"
            (filtersApplied)="loadStatistics($event)"
          />
          @if (regionsError()) {
            <p class="mb-4 text-sm text-red-600" role="alert">
              {{ regionsError() }}
            </p>
          }

          @if (statisticsError()) {
            <div
              class="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700"
              role="alert"
            >
              {{ statisticsError() }}
              <button
                type="button"
                class="ml-2 min-h-11 px-1 font-semibold underline"
                (click)="loadStatistics()"
              >
                Tentar novamente
              </button>
            </div>
          } @else if (statistics(); as data) {
            <app-metrics-cards [summary]="data.summary" />

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
              <div class="min-w-0 lg:col-span-2">
                <app-evolution-chart [evolution]="data.evolution" />
              </div>
              <div class="min-w-0">
                <app-category-breakdown [categories]="data.categories" />
              </div>
            </div>

            <app-region-distribution [regions]="data.regions" />
          } @else {
            <div
              class="bg-white rounded-xl border border-gray-200 p-6 text-center text-gray-500 sm:p-10"
              role="status"
            >
              Carregando estatísticas...
            </div>
          }

          <!-- Rodapé informativo -->
          <div class="text-center text-xs text-gray-400 pb-4">
            Critério: data de criação e status atual das ocorrências
            persistidas.
          </div>
        </main>
      </div>
    </div>
  `,
})
export class EstatisticasPageComponent implements OnInit {
  private readonly statisticsApi = inject(EstatisticasApiService);
  private readonly regionsApi = inject(RegioesApiService);

  readonly statistics = signal<OccurrenceStatistics | null>(null);
  readonly regions = signal<ManagedRegion[]>([]);
  readonly loading = signal(false);
  readonly statisticsError = signal('');
  readonly regionsError = signal('');
  readonly appliedFilters = signal<OccurrenceStatisticsFilters>({});
  readonly exportingPdf = signal(false);
  readonly exportError = signal('');

  ngOnInit() {
    this.loadRegions();
    this.loadStatistics();
  }

  exportPdf() {
    if (this.exportingPdf()) return;
    this.exportingPdf.set(true);
    this.exportError.set('');
    this.statisticsApi.exportPdf(this.appliedFilters()).subscribe({
      next: pdf => {
        const url = URL.createObjectURL(pdf);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'estatisticas.pdf';
        link.click();
        URL.revokeObjectURL(url);
        this.exportingPdf.set(false);
      },
      error: () => {
        this.exportError.set(
          'Não foi possível exportar o PDF. Tente novamente.',
        );
        this.exportingPdf.set(false);
      },
    });
  }

  loadStatistics(filters: OccurrenceStatisticsFilters = {}) {
    this.appliedFilters.set(filters);
    this.loading.set(true);
    this.statisticsError.set('');
    this.statistics.set(null);
    this.statisticsApi.getStatistics(filters).subscribe({
      next: statistics => {
        this.statistics.set(statistics);
        this.loading.set(false);
      },
      error: error => {
        this.statisticsError.set(
          apiErrorMessage(
            error,
            'Não foi possível carregar as estatísticas. Tente novamente.',
          ),
        );
        this.loading.set(false);
      },
    });
  }

  private loadRegions() {
    this.regionsApi.list().subscribe({
      next: regions => this.regions.set(regions),
      error: error => {
        this.regionsError.set(
          apiErrorMessage(
            error,
            'Não foi possível carregar as opções de região.',
          ),
        );
      },
    });
  }
}
