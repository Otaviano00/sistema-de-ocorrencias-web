import {Component, computed, input, output, signal} from '@angular/core';
import {paginate} from '../../../../core/pagination/pagination';
import {PaginationComponent} from '../../../../shared/components/pagination/pagination.component';

export interface ModerationRow {
  id: number;
  title: string;
  category: string;
  region: string;
  status: 'PENDING' | 'CONCLUDED';
  validated: boolean;
}

@Component({
  selector: 'app-pending-table',
  imports: [PaginationComponent],
  template: `
    <div
      class="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm h-full"
    >
      <h2 class="text-lg font-bold text-slate-900 mb-6">
        Ocorrências pendentes
      </h2>
      <div class="min-w-0">
        <table
          class="w-full table-fixed border-collapse text-left sm:table-auto"
        >
          <thead>
            <tr class="border-b text-[11px] text-gray-400 uppercase">
              <th class="pb-3">Ocorrência</th>
              <th class="hidden pb-3 sm:table-cell">Região</th>
              <th class="w-22 pb-3 text-right sm:w-auto">Validação</th>
            </tr>
          </thead>
          <tbody class="divide-y text-sm">
            @for (item of visibleOccurrences(); track item.id) {
              <tr
                tabindex="0"
                role="button"
                class="cursor-pointer transition hover:bg-gray-50 focus:bg-emerald-50 focus:outline-none"
                [class.bg-emerald-50]="item.id === selectedId()"
                (click)="selected.emit(item.id)"
                (keydown.enter)="selected.emit(item.id)"
                (keydown.space)="
                  $event.preventDefault(); selected.emit(item.id)
                "
              >
                <td class="wrap-anywhere py-3.5 pr-2 sm:pr-3">
                  <span class="text-xs font-mono text-gray-400"
                    >#{{ item.id }}</span
                  >
                  <p class="font-bold">{{ item.title }}</p>
                  <p class="text-xs text-gray-500">{{ item.category }}</p>
                  <p class="text-xs text-gray-500 sm:hidden">
                    {{ item.region }}
                  </p>
                </td>
                <td
                  class="hidden wrap-anywhere py-3.5 pr-2 text-xs sm:table-cell"
                >
                  {{ item.region }}
                </td>
                <td class="py-3.5 text-right text-xs">
                  <span
                    class="inline-block rounded-full px-2 py-1 text-center font-medium"
                    [class.bg-emerald-50]="item.validated"
                    [class.text-emerald-700]="item.validated"
                    [class.bg-amber-50]="!item.validated"
                    [class.text-amber-700]="!item.validated"
                  >
                    {{ item.validated ? 'Validada' : 'Não validada' }}
                  </span>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="3" class="py-6 text-center text-gray-500">
                  Nenhuma ocorrência pendente.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <app-pagination
        [page]="page()"
        [pageSize]="pageSize"
        [total]="occurrences().length"
        (pageChange)="page.set($event)"
      />
    </div>
  `,
})
export class PendingTableComponent {
  readonly occurrences = input<ModerationRow[]>([]);
  readonly page = signal(1);
  readonly pageSize = 6;
  readonly visibleOccurrences = computed(() =>
    paginate(this.occurrences(), this.page(), this.pageSize),
  );
  readonly selectedId = input<number | null>(null);
  readonly selected = output<number>();
}
