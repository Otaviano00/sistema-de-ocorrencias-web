import {Component, input} from '@angular/core';

@Component({
  selector: 'app-moderation-metrics',
  template: `
    <div class="mb-4 grid grid-cols-1 gap-2 sm:mb-6 sm:grid-cols-3 sm:gap-6">
      <div
        class="flex items-center gap-3 rounded-xl border bg-white p-3 sm:block sm:p-6"
      >
        <h2 class="text-3xl font-extrabold">{{ pending() }}</h2>
        <p class="text-xs text-gray-500">ocorrências pendentes</p>
      </div>
      <div
        class="flex items-center gap-3 rounded-xl border bg-white p-3 sm:block sm:p-6"
      >
        <h2 class="text-3xl font-extrabold text-amber-600">
          {{ pending() - validated() }}
        </h2>
        <p class="text-xs text-gray-500">aguardando validação</p>
      </div>
      <div
        class="flex items-center gap-3 rounded-xl border bg-white p-3 sm:block sm:p-6"
      >
        <h2 class="text-3xl font-extrabold text-emerald-700">
          {{ validated() }}
        </h2>
        <p class="text-xs text-gray-500">validadas nesta sessão</p>
      </div>
    </div>
  `,
})
export class ModerationMetricsComponent {
  readonly pending = input(0);
  readonly validated = input(0);
}
