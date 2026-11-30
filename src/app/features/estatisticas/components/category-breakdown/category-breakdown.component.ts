import {CommonModule} from '@angular/common';
import {Component, computed, input} from '@angular/core';
import {OccurrenceStatistics} from '../../../../core/services/estatisticas-api.service';

@Component({
  selector: 'app-category-breakdown',
  imports: [CommonModule],
  template: `
    <div
      class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between h-full"
    >
      <div>
        <h2 class="text-lg font-bold text-slate-900 mb-6">Por categoria</h2>

        @if (categories().length) {
          <div class="space-y-5">
            @for (category of categories(); track category.id) {
              <div>
                <div
                  class="flex justify-between items-center text-xs font-semibold mb-1.5"
                >
                  <span class="text-slate-800">{{ category.name }}</span>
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
  readonly maxTotal = computed(() =>
    Math.max(0, ...this.categories().map(category => category.total)),
  );
}
