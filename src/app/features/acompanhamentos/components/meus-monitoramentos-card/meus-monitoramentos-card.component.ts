import {Component, input} from '@angular/core';
import {Monitoring} from '../../../../core/services/monitoramentos-api.service';

@Component({
  selector: 'app-meus-monitoramentos-card',
  template: `
    <div class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
      <h2 class="text-lg font-bold text-slate-900 mb-6">Seus monitoramentos</h2>
      <div class="space-y-4">
        @for (item of monitoramentos(); track item.id) {
          <div class="pb-4 border-b border-gray-100 last:border-0 last:pb-0">
            <h3 class="font-bold text-slate-900 text-sm">{{ title(item) }}</h3>
            <p class="text-xs text-gray-500">{{ criteria(item) }}</p>
          </div>
        } @empty {
          <p class="text-sm text-gray-500">Nenhum monitoramento ativo.</p>
        }
      </div>
      <p class="text-[11px] text-gray-400 mt-5">
        O backend atual não disponibiliza cancelamento de monitoramentos.
      </p>
    </div>
  `,
})
export class MeusMonitoramentosCardComponent {
  readonly monitoramentos = input<Monitoring[]>([]);

  title(item: Monitoring): string {
    const region = item.region?.name ?? 'Todas as regiões';
    const category = item.category?.name ?? 'Todas as categorias';
    return `${region} · ${category}`;
  }

  criteria(item: Monitoring): string {
    if (item.regionId !== null && item.categoryId !== null)
      return 'Região e categoria';
    if (item.regionId !== null) return 'Somente região';
    return 'Somente categoria';
  }
}
