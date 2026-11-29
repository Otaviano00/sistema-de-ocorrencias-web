import {Component, computed, input, output} from '@angular/core';
import {OccurrenceMarker} from '../../../../core/services/ocorrencias-api.service';

@Component({
  selector: 'app-map-view',
  template: `
    <div
      class="bg-white border border-gray-200 rounded-2xl p-5 h-full flex flex-col justify-between"
    >
      <div class="flex items-center justify-between mb-4">
        <div>
          <span
            class="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block"
            >Mapa interativo</span
          >
          <h2 class="text-base font-bold text-slate-900">
            Ocorrências em Brasília, DF
          </h2>
        </div>
        <span class="text-xs text-gray-500"
          >Clique em um marcador para inspecionar</span
        >
      </div>
      <div
        class="relative flex-1 min-h-[340px] rounded-xl bg-[#e9efe9] border border-emerald-900/10 overflow-hidden p-4"
      >
        @for (marker of positionedMarkers(); track marker.id) {
          <button
            type="button"
            (click)="occurrenceSelected.emit(marker.id)"
            [style.left.%]="marker.xPercent"
            [style.top.%]="marker.yPercent"
            class="absolute -translate-x-1/2 -translate-y-1/2 bg-white hover:bg-emerald-50 border border-gray-200 rounded-xl px-3 py-2 shadow-sm transition text-left cursor-pointer"
          >
            <p class="text-xs font-bold text-slate-900 whitespace-nowrap">
              Ocorrência #{{ marker.id }}
            </p>
            <p class="text-[11px] text-gray-500 mt-0.5">
              {{ marker.status === 'PENDING' ? 'Pendente' : 'Concluída' }}
            </p>
          </button>
        } @empty {
          <p class="text-sm text-gray-500">Nenhuma ocorrência encontrada.</p>
        }
      </div>
    </div>
  `,
})
export class MapViewComponent {
  readonly markers = input<OccurrenceMarker[]>([]);
  readonly occurrenceSelected = output<number>();
  readonly positionedMarkers = computed(() => {
    const markers = this.markers();
    if (!markers.length) return [];
    const latitudes = markers.map(marker => marker.latitude);
    const longitudes = markers.map(marker => marker.longitude);
    const minLatitude = Math.min(...latitudes);
    const maxLatitude = Math.max(...latitudes);
    const minLongitude = Math.min(...longitudes);
    const maxLongitude = Math.max(...longitudes);
    return markers.map(marker => ({
      ...marker,
      xPercent: this.position(
        marker.longitude,
        minLongitude,
        maxLongitude,
        12,
        88,
      ),
      yPercent: this.position(
        marker.latitude,
        maxLatitude,
        minLatitude,
        14,
        86,
      ),
    }));
  });

  private position(
    value: number,
    minimum: number,
    maximum: number,
    outputMinimum: number,
    outputMaximum: number,
  ): number {
    if (minimum === maximum) return (outputMinimum + outputMaximum) / 2;
    return (
      outputMinimum +
      ((value - minimum) / (maximum - minimum)) *
        (outputMaximum - outputMinimum)
    );
  }
}
