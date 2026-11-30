import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';
import * as L from 'leaflet';
import {
  Coordinates,
  MANUAL_LOCATION_RADIUS_METERS,
  isWithinManualRadius,
} from '../../core/services/location-policy.service';

@Component({
  selector: 'app-manual-location-picker',
  template: `
    <div
      #mapContainer
      role="region"
      aria-label="Seleção manual limitada a dez metros da localização atual"
      class="isolate h-[clamp(10rem,42dvh,16rem)] overflow-hidden rounded-xl border border-gray-200"
    ></div>
    <p class="mt-2 text-[11px] text-gray-500">
      Toque no mapa ou arraste o marcador dentro do círculo. O ponto manual não
      pode ficar a mais de 10 metros da localização atual.
    </p>
  `,
})
export class ManualLocationPickerComponent implements AfterViewInit, OnDestroy {
  readonly origin = input.required<Coordinates>();
  readonly selected = input<Coordinates>();
  readonly locationSelected = output<Coordinates>();
  readonly selectionRejected = output<void>();
  private readonly container =
    viewChild.required<ElementRef<HTMLDivElement>>('mapContainer');
  private map?: L.Map;
  private marker?: L.Marker;

  constructor() {
    effect(() => {
      if (!this.map) return;
      this.setMarker(this.selected() ?? this.origin());
    });
  }

  ngAfterViewInit(): void {
    const origin = this.origin();
    this.map = L.map(this.container().nativeElement).setView(
      [origin.latitude, origin.longitude],
      18,
    );
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);
    L.circle([origin.latitude, origin.longitude], {
      radius: MANUAL_LOCATION_RADIUS_METERS,
      color: '#047857',
      fillOpacity: 0.12,
    }).addTo(this.map);
    this.setMarker(this.selected() ?? origin);
    this.map.on('click', event => this.select(event.latlng));
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private setMarker(coordinates: Coordinates): void {
    if (!this.map) return;
    if (this.marker) this.marker.remove();
    this.marker = L.marker([coordinates.latitude, coordinates.longitude], {
      draggable: true,
    })
      .on('dragend', event => this.select(event.target.getLatLng()))
      .addTo(this.map);
  }

  private select(point: L.LatLng): void {
    const selected = {latitude: point.lat, longitude: point.lng};
    if (!isWithinManualRadius(this.origin(), selected)) {
      this.selectionRejected.emit();
      this.setMarker(this.selected() ?? this.origin());
      return;
    }
    this.setMarker(selected);
    this.locationSelected.emit(selected);
  }
}
