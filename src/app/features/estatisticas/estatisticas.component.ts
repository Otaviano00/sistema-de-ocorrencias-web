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
import {AccountMenuComponent} from '../../shared/components/account-menu/account-menu.component';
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
    AccountMenuComponent,
  ],
  template: `
    <div class="flex h-screen bg-gray-50 text-slate-800 overflow-hidden">
      <!-- Menu Lateral Global -->
      <app-sidebar activeItem="estatisticas" />

      <!-- Conteúdo Principal -->
      <div class="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <!-- Header Superior -->
        <header
          class="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0"
        >
          <div class="flex items-center gap-4 text-sm text-gray-600">
            <span class="flex items-center gap-1 font-medium text-slate-900"
              >📍 Brasília, DF</span
            >
            <span class="text-gray-300">|</span>
            <span>Plataforma de participação cidadã</span>
          </div>
          <app-account-menu />
        </header>

        <!-- Corpo da Página -->
        <main class="flex-1 p-8 max-w-7xl mx-auto w-full flex flex-col">
          <!-- Título da Seção -->
          <div class="mb-6">
            <span
              class="text-xs font-semibold text-emerald-700 uppercase tracking-wider"
              >Transparência em números</span
            >
            <h1 class="text-2xl font-bold text-slate-900">
              Uma visão de como a cidade está.
            </h1>
            <p class="text-xs text-gray-500 mt-1">
              Distribuição e evolução das ocorrências registradas na plataforma
            </p>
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
                class="underline font-semibold ml-2"
                (click)="loadStatistics()"
              >
                Tentar novamente
              </button>
            </div>
          } @else if (statistics(); as data) {
            <app-metrics-cards [summary]="data.summary" />

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <div class="lg:col-span-2">
                <app-evolution-chart [evolution]="data.evolution" />
              </div>
              <div>
                <app-category-breakdown [categories]="data.categories" />
              </div>
            </div>

            <app-region-distribution [regions]="data.regions" />
          } @else {
            <div
              class="bg-white rounded-xl border border-gray-200 p-10 text-center text-gray-500"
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

  ngOnInit() {
    this.loadRegions();
    this.loadStatistics();
  }

  loadStatistics(filters: OccurrenceStatisticsFilters = {}) {
    this.loading.set(true);
    this.statisticsError.set('');
    this.statistics.set(null);
    this.statisticsApi.getStatistics(filters).subscribe({
      next: statistics => {
        this.statistics.set(statistics);
        this.loading.set(false);
      },
      error: () => {
        this.statisticsError.set(
          'Não foi possível carregar as estatísticas. Tente novamente.',
        );
        this.loading.set(false);
      },
    });
  }

  private loadRegions() {
    this.regionsApi.list().subscribe({
      next: regions => this.regions.set(regions),
      error: () => {
        this.regionsError.set('Não foi possível carregar as opções de região.');
      },
    });
  }
}
