import {CommonModule} from '@angular/common';
import {Component, input} from '@angular/core';
import {OccurrenceStatistics} from '../../../../core/services/estatisticas-api.service';

@Component({
  selector: 'app-region-distribution',
  imports: [CommonModule],
  template: `
    <div class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-8">
      <h2 class="text-lg font-bold text-slate-900 mb-6">
        Distribuição por região
      </h2>

      @if (regions().length) {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          @for (region of regions(); track region.id) {
            <div
              class="p-4 rounded-xl bg-gray-50/50 border border-gray-100 flex flex-col justify-between"
            >
              <div>
                <span
                  class="text-xs font-bold text-gray-400 uppercase tracking-wider"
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
}
