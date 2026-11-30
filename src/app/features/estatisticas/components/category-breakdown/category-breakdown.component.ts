import {CommonModule} from '@angular/common';
import {Component, computed, input, signal} from '@angular/core';
import {paginate} from '../../../../core/pagination/pagination';
import {PaginationComponent} from '../../../../shared/components/pagination/pagination.component';
import {OccurrenceStatistics} from '../../../../core/services/estatisticas-api.service';

@Component({
  selector: 'app-category-breakdown',
  imports: [CommonModule, PaginationComponent],
  template: `
    <div
      class="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between h-full"
    >
      <div>
        <h2 class="text-lg font-bold text-slate-900 mb-6">Por categoria</h2>

        @if (categories().length) {
          <div class="space-y-5">
            @for (category of visibleCategories(); track category.id) {
              <div>
                <div
                  class="flex justify-between items-center gap-2 text-xs font-semibold mb-1.5"
                >
                  <span class="min-w-0 wrap-anywhere text-slate-800">{{
                    category.name
                  }}</span>
                  <span class="text-slate-900">{{ category.total }}</span>
                </div>
                <div
                  class="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden"
                >
                  <div
                    class="bg-emerald-700 h-full rounded-full"
                    [style.width.%]="
                      maxTotal() ? (category.total / maxTotal()) * 100 : 0
                    "
                  ></div>
                </div>
              </div>
            }
          </div>
          <app-pagination
            [page]="page()"
            [pageSize]="pageSize"
            [total]="categories().length"
            (pageChange)="page.set($event)"
          />
        } @else {
          <p class="text-sm text-gray-400">
            Não há ocorrências por categoria para os filtros selecionados.
          </p>
        }
      </div>
    </div>
  `,
})
export class CategoryBreakdownComponent {
  readonly categories = input.required<OccurrenceStatistics['categories']>();
  readonly page = signal(1);
  readonly pageSize = 6;
  readonly visibleCategories = computed(() =>
    paginate(this.categories(), this.page(), this.pageSize),
  );
  readonly maxTotal = computed(() =>
    Math.max(0, ...this.categories().map(category => category.total)),
  );
}
