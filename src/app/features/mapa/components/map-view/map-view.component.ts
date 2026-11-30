import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import * as L from 'leaflet';
import {MAP_CONFIG} from '../../map.config';
import {
  OCCURRENCE_STATUS_LABEL,
  OccurrencePoint,
} from '../../occurrences.service';

@Component({
  selector: 'app-map-view',
  template: `
    <div
      class="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-3 sm:p-5"
    >
      <div class="mb-4">
        <h2 class="text-base font-bold text-slate-900">
          Ocorrências em Brasília, DF
        </h2>
        <p class="text-xs text-gray-500">
          Selecione um marcador para ver os detalhes.
        </p>
      </div>

      <div
        #mapContainer
        role="region"
        aria-label="Mapa interativo de ocorrências em Brasília, DF"
        class="occurrence-map isolate min-h-[clamp(15rem,55dvh,34rem)] lg:min-h-[340px] flex-1 overflow-hidden rounded-xl"
      ></div>
    </div>
  `,
})
export class MapViewComponent implements AfterViewInit, OnDestroy {
  readonly points = input.required<OccurrencePoint[]>();
  readonly selectedId = input<number | null>();
  readonly occurrenceSelected = output<number>();

  private readonly container =
    viewChild.required<ElementRef<HTMLDivElement>>('mapContainer');
  private readonly map = signal<L.Map | undefined>(undefined);
  private readonly markerLayer = L.layerGroup();
  private readonly markers = signal(new Map<number, L.Marker>());
  private resizeObserver?: ResizeObserver;

  constructor() {
    effect(() => {
      if (!this.map()) return;

      const markers = new Map<number, L.Marker>();
      this.markerLayer.clearLayers();
      for (const point of this.points()) {
        const label = `Ocorrência #${point.id} · ${OCCURRENCE_STATUS_LABEL[point.status]}`;
        const marker = L.marker([point.latitude, point.longitude], {
          title: label,
          icon: L.divIcon({
            className: `occurrence-pin occurrence-pin--${point.status.toLowerCase()}`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          }),
        })
          .on('click', () => this.occurrenceSelected.emit(point.id))
          .addTo(this.markerLayer);
        marker.getElement()?.setAttribute('aria-label', label);
        markers.set(point.id, marker);
      }
      this.markers.set(markers);
    });

    effect(() => {
      const selectedId = this.selectedId();
      for (const [id, marker] of this.markers()) {
        const selected = id === selectedId;
        const element = marker.getElement();
        element?.classList.toggle('occurrence-pin--selected', selected);
        element?.setAttribute('aria-pressed', String(selected));
        marker.setZIndexOffset(selected ? 1000 : 0);

        if (selected) this.map()?.panInside(marker.getLatLng());
      }
    });
  }

  ngAfterViewInit() {
    const container = this.container().nativeElement;
    const map = L.map(container).setView(MAP_CONFIG.center, MAP_CONFIG.zoom);
    L.tileLayer(MAP_CONFIG.tileUrl, MAP_CONFIG.tileOptions).addTo(map);
    this.markerLayer.addTo(map);
    this.map.set(map);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() =>
        map.invalidateSize({pan: false}),
      );
      this.resizeObserver.observe(container);
    }
  }

  ngOnDestroy() {
    this.resizeObserver?.disconnect();
    this.map()?.remove();
  }
}
