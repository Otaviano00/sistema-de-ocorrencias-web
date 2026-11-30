import {CommonModule} from '@angular/common';
import {Component, computed, input, output, signal} from '@angular/core';
import {paginate} from '../../../../core/pagination/pagination';
import {PaginationComponent} from '../../../../shared/components/pagination/pagination.component';
import {OccurrenceFollowUp} from '../../../../core/services/acompanhamentos-api.service';

@Component({
  selector: 'app-acompanhadas-list',
  imports: [CommonModule, PaginationComponent],
  template: `
    <div
      class="flex h-full flex-col rounded-xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm"
    >
      <h2 class="text-lg font-bold text-slate-900">Ocorrências acompanhadas</h2>
      <p class="mb-6 text-xs text-gray-500">
        Você receberá um e-mail quando forem concluídas.
      </p>
      <div class="space-y-4">
        @for (item of visibleItems(); track item.id) {
          <div
            class="flex flex-col items-start gap-3 border-b sm:flex-row sm:items-center sm:justify-between sm:gap-4 border-gray-100 pb-4 last:border-0 last:pb-0"
          >
            <div class="min-w-0 wrap-anywhere">
              <div class="mb-1 flex items-center gap-2">
                <span class="font-mono text-xs font-bold text-gray-400"
                  >#{{ item.occurrence.id }}</span
                >
                <span
                  class="rounded bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700"
                  >Pendente</span
                >
              </div>
              <h3 class="text-sm font-bold text-slate-900">
                {{ item.occurrence.title }}
              </h3>
              <p class="text-xs text-gray-500">
                {{ item.occurrence.category.name }} •
                {{ item.occurrence.region.name }}
              </p>
            </div>
            <button
              type="button"
              [disabled]="cancelingId() === item.occurrenceId"
              (click)="cancelRequested.emit(item.occurrenceId)"
              class="min-h-11 shrink-0 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
            >
              {{
                cancelingId() === item.occurrenceId
                  ? 'Cancelando...'
                  : 'Deixar de acompanhar'
              }}
            </button>
          </div>
        } @empty {
          <p class="text-sm text-gray-500">
            Você ainda não acompanha ocorrências.
          </p>
        }
      </div>
      <app-pagination
        [page]="page()"
        [pageSize]="pageSize"
        [total]="acompanhadas().length"
        (pageChange)="page.set($event)"
      />
    </div>
  `,
})
export class AcompanhadasListComponent {
  readonly acompanhadas = input<OccurrenceFollowUp[]>([]);
  readonly page = signal(1);
  readonly pageSize = 5;
  readonly visibleItems = computed(() =>
    paginate(this.acompanhadas(), this.page(), this.pageSize),
  );
  readonly cancelingId = input<number | null>(null);
  readonly cancelRequested = output<number>();
}
