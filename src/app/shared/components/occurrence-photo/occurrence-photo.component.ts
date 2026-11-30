import {Component, computed, inject, input, signal} from '@angular/core';
import {OcorrenciasApiService} from '../../../core/services/ocorrencias-api.service';

/**
 * Shows the stored photo of an occurrence, if it has one.
 * Hides itself when the image fails to load (e.g. no stored bytes).
 */
@Component({
  selector: 'app-occurrence-photo',
  template: `
    @if (src(); as photoSrc) {
      <img
        [src]="photoSrc"
        [alt]="'Foto da ocorrência #' + occurrenceId()"
        (error)="failedId.set(occurrenceId())"
        class="mb-6 max-h-64 w-full rounded-lg border border-gray-200 object-cover"
      />
    }
  `,
})
export class OccurrencePhotoComponent {
  private readonly ocorrenciasApi = inject(OcorrenciasApiService);
  readonly occurrenceId = input.required<number>();
  readonly cover = input.required<string | null>();
  readonly failedId = signal<number | null>(null);
  readonly src = computed(() => {
    const id = this.occurrenceId();
    if (this.cover() === null || this.failedId() === id) return null;
    return this.ocorrenciasApi.coverUrl(id);
  });
}
