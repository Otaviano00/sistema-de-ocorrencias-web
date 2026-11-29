import {Component, input} from '@angular/core';

@Component({
  selector: 'app-moderation-metrics',
  template: `
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
      <div class="bg-white p-6 rounded-xl border">
        <h2 class="text-3xl font-extrabold">{{ pending() }}</h2>
        <p class="text-xs text-gray-500">ocorrências pendentes</p>
      </div>
      <div class="bg-white p-6 rounded-xl border">
        <h2 class="text-3xl font-extrabold text-amber-600">
          {{ pending() - validated() }}
        </h2>
        <p class="text-xs text-gray-500">aguardando validação</p>
      </div>
      <div class="bg-white p-6 rounded-xl border">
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
