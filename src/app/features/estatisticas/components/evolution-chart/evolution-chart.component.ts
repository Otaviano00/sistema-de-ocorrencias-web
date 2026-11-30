import {CommonModule} from '@angular/common';
import {Component, computed, input} from '@angular/core';
import {OccurrenceStatistics} from '../../../../core/services/estatisticas-api.service';

@Component({
  selector: 'app-evolution-chart',
  imports: [CommonModule],
  template: `
    <div
      class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between h-full"
    >
      <div>
        <div class="flex justify-between items-center mb-1">
          <h2 class="text-lg font-bold text-slate-900">
            Evolução dos registros
          </h2>
          <div class="flex items-center gap-4 text-xs font-medium">
            <span class="flex items-center gap-1.5 text-amber-700"
              ><span
                class="w-2.5 h-2.5 rounded bg-amber-600 inline-block"
              ></span>
              Pendentes</span
            >
            <span class="flex items-center gap-1.5 text-emerald-800"
              ><span
                class="w-2.5 h-2.5 rounded bg-emerald-700 inline-block"
              ></span>
              Concluídas</span
            >
          </div>
        </div>
        <p class="text-xs text-gray-400 mb-6">
          Por mês de criação, agrupadas pelo status atual
        </p>

        @if (chartData().length) {
          <div
            class="h-56 flex items-end justify-between gap-4 border-b border-gray-200 pb-2 px-2 relative overflow-x-auto"
          >
            @for (column of chartData(); track column.period) {
              <div
                class="flex-1 flex flex-col items-center h-full justify-end gap-1 group min-w-8"
              >
                <span class="text-[11px] font-bold text-slate-700">{{
                  column.total
                }}</span>
                <div
                  class="w-full max-w-[48px] bg-amber-600 rounded-t flex flex-col justify-end overflow-hidden"
                  [style.height.px]="column.height"
                  [attr.aria-label]="
                    column.pending +
                    ' pendentes e ' +
                    column.concluded +
                    ' concluídas'
                  "
                >
                  <div
                    class="bg-emerald-700 w-full"
                    [style.height.px]="column.concludedHeight"
                  ></div>
                </div>
                <span class="text-[11px] text-gray-400 mt-2 whitespace-nowrap">
                  {{ periodLabel(column.period) }}
                </span>
              </div>
            }
          </div>
        } @else {
          <p class="text-sm text-gray-400">
            Não há ocorrências no período selecionado.
          </p>
        }
      </div>
    </div>
  `,
})
export class EvolutionChartComponent {
  readonly evolution = input.required<OccurrenceStatistics['evolution']>();
  private readonly maxTotal = computed(() =>
    Math.max(0, ...this.evolution().map(month => month.total)),
  );
  readonly chartData = computed(() =>
    this.evolution().map(month => {
      const height = this.maxTotal()
        ? (month.total / this.maxTotal()) * 140
        : 0;
      return {
        ...month,
        height,
        concludedHeight: month.total
          ? (month.concluded / month.total) * height
          : 0,
      };
    }),
  );

  periodLabel(period: string) {
    const [year, month] = period.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('pt-BR', {
      month: 'short',
      year: '2-digit',
      timeZone: 'UTC',
    });
  }
}
