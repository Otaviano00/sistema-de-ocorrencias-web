import {Component, input, output} from '@angular/core';
import {OccurrenceDetail} from '../../../../core/services/ocorrencias-api.service';
import {OccurrencePhotoComponent} from '../../../../shared/components/occurrence-photo/occurrence-photo.component';

@Component({
  selector: 'app-moderation-detail',
  imports: [OccurrencePhotoComponent],
  template: `
    <div
      class="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between h-full wrap-anywhere lg:overflow-y-auto"
    >
      <div>
        <span class="text-xs font-mono text-gray-400"
          >#{{ ocorrencia().id }}</span
        >
        <h2 class="text-xl font-bold mb-3">
          Ocorrência #{{ ocorrencia().id }}
        </h2>
        <div class="mb-4 flex flex-wrap gap-2 sm:mb-6">
          <span
            class="text-xs bg-amber-50 text-amber-700 px-2 py-1 rounded-full"
            >Pendente</span
          >
          @if (validated()) {
            <span
              class="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full"
              >✓ Validada</span
            >
          }
        </div>
        <app-occurrence-photo
          [occurrenceId]="ocorrencia().id"
          [cover]="ocorrencia().cover"
        />
        <p class="mb-6 wrap-anywhere text-sm whitespace-pre-wrap text-gray-600">
          {{ ocorrencia().description }}
        </p>
        <div class="p-4 rounded-xl bg-gray-50 mb-6">
          <h3 class="font-bold text-sm">{{ ocorrencia().region }}</h3>
          <p class="text-xs text-gray-500">
            {{ ocorrencia().category }} • {{ ocorrencia().latitude }},
            {{ ocorrencia().longitude }}
          </p>
        </div>
      </div>
      <div class="flex flex-col gap-3">
        @if (!validated()) {
          <button
            type="button"
            [disabled]="saving()"
            (click)="validate.emit()"
            class="bg-amber-600 disabled:opacity-50 text-white min-h-11 py-3 rounded-xl text-sm"
          >
            Validar ocorrência
          </button>
        }
        <button
          type="button"
          [disabled]="saving() || !validated()"
          (click)="conclude.emit()"
          class="bg-emerald-700 disabled:opacity-50 text-white min-h-11 py-3 rounded-xl text-sm"
        >
          Confirmar resolução e concluir
        </button>
        <p class="text-[11px] text-center text-gray-400">
          A conclusão só é permitida após a validação.
        </p>
      </div>
    </div>
  `,
})
export class ModerationDetailComponent {
  readonly ocorrencia = input.required<OccurrenceDetail>();
  readonly validated = input(false);
  readonly saving = input(false);
  readonly validate = output<void>();
  readonly conclude = output<void>();
}
