import {CommonModule} from '@angular/common';
import {Component, input, output} from '@angular/core';
import {OccurrenceFollowUp} from '../../../../core/services/acompanhamentos-api.service';

@Component({
  selector: 'app-acompanhadas-list',
  imports: [CommonModule],
  template: `
    <div
      class="flex h-full flex-col rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
    >
      <h2 class="text-lg font-bold text-slate-900">Ocorrências acompanhadas</h2>
      <p class="mb-6 text-xs text-gray-500">
        Você receberá um e-mail quando forem concluídas.
      </p>
      <div class="space-y-4">
        @for (item of acompanhadas(); track item.id) {
          <div
            class="flex items-center justify-between gap-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0"
          >
            <div>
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
              class="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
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
    </div>
  `,
})
export class AcompanhadasListComponent {
  readonly acompanhadas = input<OccurrenceFollowUp[]>([]);
  readonly cancelingId = input<number | null>(null);
  readonly cancelRequested = output<number>();
}
