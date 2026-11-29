import {Component, input} from '@angular/core';
import {OccurrenceDetail} from '../../../../core/services/ocorrencias-api.service';

@Component({
  selector: 'app-occurrence-detail',
  template: `
    <div
      class="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col h-full overflow-y-auto"
    >
      <div class="flex justify-between items-start mb-4">
        <span class="text-xs font-bold text-gray-400 uppercase tracking-wider"
          >Ocorrência #{{ ocorrencia().id }}</span
        >
        <span
          class="text-xs bg-amber-50 text-amber-700 font-medium px-2.5 py-1 rounded-full"
        >
          {{ ocorrencia().status === 'PENDING' ? 'Pendente' : 'Concluída' }}
        </span>
      </div>
      <h2 class="text-xl font-bold text-slate-900 mb-2">
        Ocorrência #{{ ocorrencia().id }}
      </h2>
      <div
        class="inline-flex bg-emerald-50 text-emerald-800 text-xs font-medium px-2.5 py-1 rounded-md mb-6"
      >
        {{ ocorrencia().category }}
      </div>
      @if (ocorrencia().cover) {
        <img
          [src]="ocorrencia().cover!"
          alt="Foto da ocorrência"
          class="rounded-lg mb-6 max-h-56 w-full object-cover"
        />
      }
      <section class="mb-6">
        <h3
          class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1"
        >
          Descrição
        </h3>
        <p class="text-sm text-gray-600 leading-relaxed">
          {{ ocorrencia().description }}
        </p>
      </section>
      <section>
        <h3
          class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1"
        >
          Localização
        </h3>
        <p class="text-sm font-semibold text-slate-800">
          {{ ocorrencia().region }}
        </p>
        <p class="text-xs text-gray-400 font-mono mt-0.5">
          {{ ocorrencia().latitude }}, {{ ocorrencia().longitude }}
        </p>
      </section>
    </div>
  `,
})
export class OccurrenceDetailComponent {
  readonly ocorrencia = input.required<OccurrenceDetail>();
}
