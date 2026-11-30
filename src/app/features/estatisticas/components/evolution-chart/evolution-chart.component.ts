import {CommonModule} from '@angular/common';
import {Component, computed, input} from '@angular/core';
import {OccurrenceStatistics} from '../../../../core/services/estatisticas-api.service';

@Component({
  selector: 'app-evolution-chart',
  imports: [CommonModule],
  template: `
    <div
      class="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between h-full"
    >
      <div>
        <div
          class="mb-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2"
        >
          <h2 class="text-lg font-bold text-slate-900">
            Evolução dos registros
          </h2>
          <div
            class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium"
          >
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
            role="region"
            aria-label="Gráfico de evolução por mês"
            tabindex="0"
            class="flex h-56 items-end gap-2 overflow-x-auto rounded border-b border-gray-200 px-1 pb-2 focus-visible:outline-emerald-700 sm:gap-4 sm:px-2"
          >
            @for (column of chartData(); track column.period) {
              <div
                class="flex-1 flex flex-col items-center h-full justify-end gap-1 min-w-14"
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
                <span class="text-[11px] text-gray-600 mt-2 whitespace-nowrap">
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
