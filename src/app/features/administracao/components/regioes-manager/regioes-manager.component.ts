import {CommonModule} from '@angular/common';
import {Component, computed, inject, OnInit, signal} from '@angular/core';
import {
  ManagedRegion,
  RecognizedRegion,
  RegioesApiService,
} from '../../../../core/services/regioes-api.service';
import {apiErrorMessage} from '../../../../core/http/api-error';
import {paginate} from '../../../../core/pagination/pagination';
import {PaginationComponent} from '../../../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-regioes-manager',
  imports: [CommonModule, PaginationComponent],
  template: `
    <div
      class="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between h-full"
    >
      <div>
        <div class="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 class="text-lg font-bold text-slate-900">Regiões atendidas</h2>
          <span class="text-xs text-gray-400">{{ activeCount() }} ativas</span>
        </div>
        <p class="text-xs text-gray-400 mb-4">
          Resultados reconhecidos pela API de mapas, sem desenho manual.
        </p>

        <form class="mb-4 flex gap-2" (submit)="search($event)">
          <label class="sr-only" for="region-search">Buscar região</label>
          <input
            id="region-search"
            type="search"
            [value]="query()"
            (input)="query.set(readValue($event))"
            placeholder="Buscar bairro reconhecido"
            minlength="3"
            class="min-h-11 min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-base lg:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
          <button
            type="submit"
            [disabled]="loading() || query().trim().length < 3"
            class="min-h-11 shrink-0 rounded-lg bg-emerald-700 px-4 text-sm text-white disabled:opacity-50"
          >
            Buscar
          </button>
        </form>

        @if (error()) {
          <p role="alert" class="mb-3 text-xs text-rose-700">{{ error() }}</p>
        }
        @if (loading()) {
          <p class="mb-3 text-xs text-gray-500">Consultando regiões...</p>
        }
        @if (results().length) {
          <ul class="mb-2 divide-y divide-gray-100 border rounded-lg">
            @for (result of visibleResults(); track result.providerId) {
              <li class="flex items-center justify-between gap-2 p-3">
                <div class="min-w-0 wrap-anywhere">
                  <p class="text-sm font-semibold text-slate-900">
                    {{ result.name }}
                  </p>
                  <p class="text-xs text-gray-500">
                    {{ context(result) }}
                  </p>
                </div>
                <button
                  type="button"
                  [disabled]="savingProviderId() === result.providerId"
                  (click)="activate(result)"
                  class="min-h-11 shrink-0 px-2 text-xs font-semibold text-emerald-700 disabled:opacity-50"
                >
                  Ativar
                </button>
              </li>
            }
          </ul>
          <app-pagination
            [page]="resultsPage()"
            [pageSize]="resultsPageSize"
            [total]="results().length"
            (pageChange)="resultsPage.set($event)"
          />
        }

        <div class="overflow-x-auto mb-6">
          <table class="w-full table-fixed border-collapse text-left">
            <thead>
              <tr
                class="border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase"
              >
                <th class="pb-3">Região</th>
                <th class="w-25 pb-3 text-right sm:w-36">Atendimento</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 text-sm">
              @for (region of visibleRegioes(); track region.id) {
                <tr
                  class="odd:bg-white even:bg-gray-50/60 hover:bg-emerald-50/40"
                >
                  <td class="wrap-anywhere py-2 pr-2">
                    <p class="font-bold text-slate-900">{{ region.name }}</p>
                    <p class="text-xs text-gray-400">{{ context(region) }}</p>
                  </td>
                  <td class="py-2 text-right text-xs">
                    <div
                      class="flex flex-wrap items-center justify-end gap-x-2"
                    >
                      @if (region.isActive) {
                        <span
                          class="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded"
                          >Ativa</span
                        >
                        <button
                          type="button"
                          (click)="deactivate(region)"
                          class="min-h-11 px-2 text-gray-600"
                        >
                          Desativar
                        </button>
                      } @else {
                        <span
                          class="bg-amber-50 text-amber-700 px-2 py-0.5 rounded"
                          >Inativa</span
                        >
                        <button
                          type="button"
                          (click)="reactivate(region)"
                          class="min-h-11 px-2 font-semibold text-emerald-700"
                        >
                          Ativar
                        </button>
                      }
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="2" class="py-4 text-xs text-gray-500">
                    Nenhuma região cadastrada.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <app-pagination
          [page]="page()"
          [pageSize]="pageSize"
          [total]="regioes().length"
          (pageChange)="page.set($event)"
        />
      </div>
      <div class="pt-4 border-t border-gray-100">
        <h3 class="text-xs font-bold text-slate-900 mb-1">
          Sem desenho manual de áreas
        </h3>
        <p class="text-xs text-gray-500">
          Regiões são reconhecidas pelo município e estado. Uma região inativa
          bloqueia novos registros e preserva os existentes.
        </p>
      </div>
    </div>
  `,
})
export class RegioesManagerComponent implements OnInit {
  private readonly api = inject(RegioesApiService);
  readonly query = signal('');
  readonly results = signal<RecognizedRegion[]>([]);
  readonly resultsPage = signal(1);
  readonly resultsPageSize = 5;
  readonly visibleResults = computed(() =>
    paginate(this.results(), this.resultsPage(), this.resultsPageSize),
  );
  readonly regioes = signal<ManagedRegion[]>([]);
  readonly page = signal(1);
  readonly pageSize = 5;
  readonly visibleRegioes = computed(() =>
    paginate(this.regioes(), this.page(), this.pageSize),
  );
  readonly loading = signal(false);
  readonly error = signal('');
  readonly savingProviderId = signal<string | null>(null);

  ngOnInit() {
    this.api.list().subscribe({
      next: regions => this.regioes.set(regions),
      error: error =>
        this.error.set(
          apiErrorMessage(error, 'Não foi possível carregar as regiões.'),
        ),
    });
  }

  activeCount() {
    return this.regioes().filter(region => region.isActive).length;
  }

  search(event?: Event) {
    event?.preventDefault();
    const query = this.query().trim();
    if (query.length < 3) return;
    this.loading.set(true);
    this.error.set('');
    this.results.set([]);
    this.api.search(query).subscribe({
      next: results => {
        this.results.set(results);
        this.loading.set(false);
      },
      error: error => {
        this.loading.set(false);
        this.error.set(
          apiErrorMessage(
            error,
            'Não foi possível buscar regiões reconhecidas.',
          ),
        );
      },
    });
  }

  activate(region: RecognizedRegion) {
    this.savingProviderId.set(region.providerId);
    this.error.set('');
    this.api.activate(region).subscribe({
      next: saved => this.merge(saved),
      error: error => {
        this.savingProviderId.set(null);
        this.error.set(
          apiErrorMessage(error, 'Não foi possível ativar a região.'),
        );
      },
    });
  }

  deactivate(region: ManagedRegion) {
    this.api.deactivate(region.id).subscribe({
      next: saved => this.merge(saved),
      error: error =>
        this.error.set(
          apiErrorMessage(error, 'Não foi possível desativar a região.'),
        ),
    });
  }

  reactivate(region: ManagedRegion) {
    this.api.reactivate(region.id).subscribe({
      next: saved => this.merge(saved),
      error: error =>
        this.error.set(
          apiErrorMessage(error, 'Não foi possível ativar a região.'),
        ),
    });
  }

  context(region: RecognizedRegion) {
    return [region.municipality, region.state].filter(Boolean).join(', ');
  }

  readValue(event: Event) {
    return (event.target as HTMLInputElement).value;
  }

  private merge(region: ManagedRegion) {
    this.regioes.update(regions =>
      [...regions.filter(item => item.id !== region.id), region].sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
    );
    this.results.update(results =>
      results.filter(item => item.providerId !== region.providerId),
    );
    this.savingProviderId.set(null);
  }
}
