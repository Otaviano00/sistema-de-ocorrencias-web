import {Component, input, output} from '@angular/core';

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
  template: `
    <div
      class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-full"
    >
      <h2 class="text-lg font-bold text-slate-900 mb-6">
        Ocorrências pendentes
      </h2>
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="border-b text-[11px] text-gray-400 uppercase">
            <th class="pb-3">Ocorrência</th>
            <th class="pb-3">Região</th>
            <th class="pb-3 text-right">Validação</th>
          </tr>
        </thead>
        <tbody class="divide-y text-sm">
          @for (item of occurrences(); track item.id) {
            <tr
              class="cursor-pointer"
              [class.bg-emerald-50]="item.id === selectedId()"
              (click)="selected.emit(item.id)"
            >
              <td class="py-3.5">
                <span class="text-xs font-mono text-gray-400"
                  >#{{ item.id }}</span
                >
                <p class="font-bold">{{ item.title }}</p>
                <p class="text-xs text-gray-500">{{ item.category }}</p>
              </td>
              <td class="py-3.5 text-xs">{{ item.region }}</td>
              <td class="py-3.5 text-right text-xs">
                {{ item.validated ? 'Validada' : 'Não validada' }}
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
  `,
})
export class PendingTableComponent {
  readonly occurrences = input<ModerationRow[]>([]);
  readonly selectedId = input<number | null>(null);
  readonly selected = output<number>();
}
