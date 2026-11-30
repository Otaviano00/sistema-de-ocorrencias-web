import {Component, computed, input, output, signal} from '@angular/core';
import {paginate} from '../../../../core/pagination/pagination';
import {PaginationComponent} from '../../../../shared/components/pagination/pagination.component';
import {Monitoring} from '../../../../core/services/monitoramentos-api.service';

@Component({
  selector: 'app-meus-monitoramentos-card',
  imports: [PaginationComponent],
  template: `
    <div
      class="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm"
    >
      <h2 class="text-lg font-bold text-slate-900 mb-6">Seus monitoramentos</h2>
      <div class="space-y-4">
        @for (item of visibleItems(); track item.id) {
          <div
            class="flex flex-col items-start gap-3 border-b sm:flex-row sm:items-center sm:justify-between sm:gap-4 border-gray-100 pb-4 last:border-0 last:pb-0"
          >
            <div class="min-w-0 wrap-anywhere">
              <h3 class="font-bold text-slate-900 text-sm">
                {{ title(item) }}
              </h3>
              <p class="text-xs text-gray-500">{{ criteria(item) }}</p>
            </div>
            <button
              type="button"
              [disabled]="cancelingId() === item.id"
              (click)="cancelRequested.emit(item.id)"
              class="min-h-11 shrink-0 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
            >
              {{
                cancelingId() === item.id
                  ? 'Cancelando...'
                  : 'Deixar de acompanhar'
              }}
            </button>
          </div>
        } @empty {
          <p class="text-sm text-gray-500">Nenhum monitoramento ativo.</p>
        }
      </div>
      <app-pagination
        [page]="page()"
        [pageSize]="pageSize"
        [total]="monitoramentos().length"
        (pageChange)="page.set($event)"
      />
    </div>
  `,
})
export class MeusMonitoramentosCardComponent {
  readonly monitoramentos = input<Monitoring[]>([]);
  readonly page = signal(1);
  readonly pageSize = 5;
  readonly visibleItems = computed(() =>
    paginate(this.monitoramentos(), this.page(), this.pageSize),
  );
  readonly cancelingId = input<number | null>(null);
  readonly cancelRequested = output<number>();

  title(item: Monitoring): string {
    const region = item.region?.name ?? 'Todas as regiões';
    const category = item.category?.name ?? 'Todas as categorias';
    return `${region} · ${category}`;
  }

  criteria(item: Monitoring): string {
    if (item.regionId !== null && item.categoryId !== null)
      return 'Região e categoria';
    if (item.regionId !== null) return 'Somente região';
    return 'Somente categoria';
  }
}
