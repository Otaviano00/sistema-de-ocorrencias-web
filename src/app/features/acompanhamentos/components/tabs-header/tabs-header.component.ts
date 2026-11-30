import {CommonModule} from '@angular/common';
import {Component, input, output} from '@angular/core';

export type FollowUpsTab = 'occurrences' | 'monitorings';

@Component({
  selector: 'app-tabs-header',
  imports: [CommonModule],
  template: `
    <div
      class="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-gray-200 bg-white px-2 pt-1 shadow-sm sm:mb-6 sm:flex sm:gap-8 sm:px-6 sm:pt-4"
    >
      <button
        type="button"
        (click)="tabChange.emit('occurrences')"
        [attr.aria-pressed]="activeTab() === 'occurrences'"
        class="flex min-h-11 min-w-0 flex-wrap items-center justify-center gap-x-2 gap-y-1 border-b-2 px-1 py-2 text-center text-xs sm:justify-start sm:px-0 sm:pt-0 sm:pb-3 sm:text-left sm:text-sm"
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
        [attr.aria-pressed]="activeTab() === 'monitorings'"
        class="flex min-h-11 min-w-0 flex-wrap items-center justify-center gap-x-2 gap-y-1 border-b-2 px-1 py-2 text-center text-xs sm:justify-start sm:px-0 sm:pt-0 sm:pb-3 sm:text-left sm:text-sm"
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
