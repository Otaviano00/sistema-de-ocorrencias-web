import {CommonModule} from '@angular/common';
import {Component, computed, input, signal} from '@angular/core';
import {paginate} from '../../../../core/pagination/pagination';
import {PaginationComponent} from '../../../../shared/components/pagination/pagination.component';
import {OccurrenceStatistics} from '../../../../core/services/estatisticas-api.service';

@Component({
  selector: 'app-region-distribution',
  imports: [CommonModule, PaginationComponent],
  template: `
    <div
      class="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm mb-8"
    >
      <h2 class="text-lg font-bold text-slate-900 mb-6">
        Distribuição por região
      </h2>

      @if (regions().length) {
        <div
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6"
        >
          @for (region of visibleRegions(); track region.id) {
            <div
              class="p-4 rounded-xl bg-gray-50/50 border border-gray-100 flex flex-col justify-between"
            >
              <div>
                <span
                  class="text-xs font-bold wrap-anywhere text-gray-500 uppercase tracking-wider"
                  >{{ region.name }}</span
                >
                <h3 class="text-3xl font-extrabold text-slate-900 my-1">
                  {{ region.total }}
                </h3>
              </div>
              <p
                class="text-xs text-gray-500 mt-2 pt-2 border-t border-gray-200/60"
              >
                {{ region.pending }} pendentes • {{ region.concluded }}
                concluídas
              </p>
            </div>
          }
        </div>
        <app-pagination
          [page]="page()"
          [pageSize]="pageSize"
          [total]="regions().length"
          (pageChange)="page.set($event)"
        />
      } @else {
        <p class="text-sm text-gray-400">
          Não há ocorrências por região para os filtros selecionados.
        </p>
      }
    </div>
  `,
})
export class RegionDistributionComponent {
  readonly regions = input.required<OccurrenceStatistics['regions']>();
  readonly page = signal(1);
  readonly pageSize = 8;
  readonly visibleRegions = computed(() =>
    paginate(this.regions(), this.page(), this.pageSize),
  );
}
