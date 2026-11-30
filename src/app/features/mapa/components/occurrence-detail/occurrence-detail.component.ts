import {Component, computed, inject, input, signal} from '@angular/core';
import {AcompanhamentosApiService} from '../../../../core/services/acompanhamentos-api.service';
import {apiErrorMessage} from '../../../../core/http/api-error';
import {OcorrenciasApiService} from '../../../../core/services/ocorrencias-api.service';
import {
  OCCURRENCE_STATUS_LABEL,
  OccurrenceDetail,
} from '../../occurrences.service';

@Component({
  selector: 'app-occurrence-detail',
  template: `
    @let occurrence = ocorrencia();
    <div
      class="flex flex-col justify-between bg-white p-4 lg:h-full lg:overflow-y-auto lg:rounded-xl lg:border lg:border-gray-200 lg:p-5 lg:shadow-sm"
    >
      <div>
        <div class="mb-6 flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-xl font-bold text-slate-900">
            Ocorrência #{{ occurrence.id }}
          </h2>
          <span
            class="rounded-full px-2.5 py-1 text-xs font-medium"
            [class.bg-amber-50]="occurrence.status === 'PENDING'"
            [class.text-amber-800]="occurrence.status === 'PENDING'"
            [class.bg-emerald-50]="occurrence.status === 'CONCLUDED'"
            [class.text-emerald-800]="occurrence.status === 'CONCLUDED'"
            >{{ statusLabel() }}</span
          >
        </div>
        @if (coverSrc(); as src) {
          <img
            [src]="src"
            [alt]="'Foto da ocorrência #' + occurrence.id"
            (error)="failedCoverId.set(occurrence.id)"
            class="mb-6 max-h-64 w-full rounded-lg border border-gray-200 object-cover"
          />
        }
        <dl>
          <div class="mb-6">
            <dt class="mb-1 text-xs font-bold text-gray-500 uppercase">
              Descrição
            </dt>
            <dd
              class="whitespace-pre-line wrap-break-word text-sm text-gray-600"
            >
              {{ occurrence.description }}
            </dd>
          </div>
          <div class="mb-6">
            <dt class="mb-1 text-xs font-bold text-gray-500 uppercase">
              Categoria
            </dt>
            <dd class="text-sm font-semibold text-slate-800">
              {{ occurrence.category }}
            </dd>
          </div>
          <div class="mb-6">
            <dt class="mb-1 text-xs font-bold text-gray-500 uppercase">
              Localização
            </dt>
            <dd>
              <p class="text-sm font-semibold text-slate-800">
                {{ occurrence.region }}
              </p>
              <p class="mt-0.5 font-mono text-xs text-gray-500">
                {{ occurrence.latitude }}, {{ occurrence.longitude }}
              </p>
            </dd>
          </div>
        </dl>
      </div>
      <div class="border-t border-gray-100 pt-4">
        @if (error()) {
          <p role="alert" class="mb-2 text-center text-xs text-rose-700">
            {{ error() }}
          </p>
        }
        <button
          type="button"
          [disabled]="
            following() || followed() || occurrence.status !== 'PENDING'
          "
          (click)="follow()"
          class="mb-2 min-h-11 w-full rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50"
        >
          {{
            followed()
              ? 'Já acompanhando'
              : following()
                ? 'Acompanhando...'
                : 'Acompanhar ocorrência'
          }}
        </button>
        <p class="text-center text-[11px] text-gray-500">
          Entre para receber um e-mail na conclusão.
        </p>
      </div>
    </div>
  `,
})
export class OccurrenceDetailComponent {
  private readonly followUps = inject(AcompanhamentosApiService);
  private readonly ocorrenciasApi = inject(OcorrenciasApiService);
  readonly ocorrencia = input.required<OccurrenceDetail>();
  readonly following = signal(false);
  readonly followed = signal(false);
  readonly error = signal('');
  readonly statusLabel = computed(
    () => OCCURRENCE_STATUS_LABEL[this.ocorrencia().status],
  );
  readonly failedCoverId = signal<number | null>(null);
  readonly coverSrc = computed(() => {
    const {id, cover} = this.ocorrencia();
    if (cover === null || this.failedCoverId() === id) return null;
    return this.ocorrenciasApi.coverUrl(id);
  });

  follow(): void {
    this.following.set(true);
    this.error.set('');
    this.followUps.follow(this.ocorrencia().id).subscribe({
      next: () => {
        this.following.set(false);
        this.followed.set(true);
      },
      error: error => {
        this.following.set(false);
        this.error.set(
          apiErrorMessage(
            error,
            'Não foi possível acompanhar esta ocorrência.',
          ),
        );
      },
    });
  }
}
