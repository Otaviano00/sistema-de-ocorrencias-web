import {CommonModule} from '@angular/common';
import {Component, input, output} from '@angular/core';

export type FollowUpsTab = 'occurrences' | 'monitorings';

@Component({
  selector: 'app-tabs-header',
  imports: [CommonModule],
  template: `
    <div
      class="mb-6 flex gap-8 rounded-xl border border-gray-200 bg-white px-6 pt-4 shadow-sm"
    >
      <button
        type="button"
        (click)="tabChange.emit('occurrences')"
        class="flex items-center gap-2 border-b-2 pb-3 text-sm"
        [class.border-emerald-700]="activeTab() === 'occurrences'"
        [class.border-transparent]="activeTab() !== 'occurrences'"
        [class.font-bold]="activeTab() === 'occurrences'"
      >
        Ocorrências acompanhadas
        <span
          class="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600"
          >{{ occurrencesCount() }}</span
        >
      </button>
      <button
        type="button"
        (click)="tabChange.emit('monitorings')"
        class="flex items-center gap-2 border-b-2 pb-3 text-sm"
        [class.border-emerald-700]="activeTab() === 'monitorings'"
        [class.border-transparent]="activeTab() !== 'monitorings'"
        [class.font-bold]="activeTab() === 'monitorings'"
      >
        Monitoramentos ativos
        <span
          class="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600"
          >{{ monitoringsCount() }}</span
        >
      </button>
    </div>
  `,
})
export class TabsHeaderComponent {
  readonly activeTab = input<FollowUpsTab>('occurrences');
  readonly occurrencesCount = input(0);
  readonly monitoringsCount = input(0);
  readonly tabChange = output<FollowUpsTab>();
}
