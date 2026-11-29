import {Component, inject, input, OnInit, signal} from '@angular/core';
import {Router} from '@angular/router';
import {
  OccurrenceDetail,
  OccurrenceMarker,
  OcorrenciasApiService,
} from '../../core/services/ocorrencias-api.service';
import {SidebarComponent} from '../../shared/components/sidebar/sidebar.component';
import {HeaderComponent} from './components/header/header.component';
import {MapViewComponent} from './components/map-view/map-view.component';
import {OccurrenceDetailComponent} from './components/occurrence-detail/occurrence-detail.component';

@Component({
  selector: 'app-mapa-page',
  imports: [
    SidebarComponent,
    HeaderComponent,
    MapViewComponent,
    OccurrenceDetailComponent,
  ],
  template: `
    <div class="flex h-screen bg-gray-50 text-slate-800 overflow-hidden">
      <app-sidebar activeItem="mapa" />
      <div class="flex-1 flex flex-col min-w-0">
        <app-header />
        <main class="flex-1 p-6 overflow-y-auto">
          @if (errorMessage()) {
            <p role="alert" class="mb-4 text-sm text-rose-700">
              {{ errorMessage() }}
            </p>
          }
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            <div class="lg:col-span-2 h-full">
              <app-map-view
                [markers]="markers()"
                (occurrenceSelected)="selectOccurrence($event)"
              />
            </div>
            <div class="h-full">
              @if (activeOccurrence(); as occurrence) {
                <app-occurrence-detail [ocorrencia]="occurrence" />
              } @else {
                <div
                  class="bg-white p-5 rounded-xl border border-gray-200 text-sm text-gray-500"
                >
                  {{
                    loading()
                      ? 'Carregando ocorrência...'
                      : 'Selecione uma ocorrência no mapa.'
                  }}
                </div>
              }
            </div>
          </div>
        </main>
      </div>
    </div>
  `,
})
export class MapaPageComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly api = inject(OcorrenciasApiService);

  readonly ocorrenciaId = input<string | undefined>(undefined);
  readonly markers = signal<OccurrenceMarker[]>([]);
  readonly activeOccurrence = signal<OccurrenceDetail | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal('');

  ngOnInit(): void {
    this.api.list().subscribe({
      next: markers => {
        this.markers.set(markers);
        const requestedId = Number(this.ocorrenciaId());
        const initialId =
          Number.isInteger(requestedId) && requestedId > 0
            ? requestedId
            : markers[0]?.id;
        if (initialId !== undefined) this.loadDetail(initialId);
        else this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Não foi possível carregar as ocorrências.');
      },
    });
  }

  selectOccurrence(id: number): void {
    this.loadDetail(id);
    void this.router.navigate(['/mapa', id]);
  }

  private loadDetail(id: number): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.api.getById(id).subscribe({
      next: occurrence => {
        this.activeOccurrence.set(occurrence);
        this.loading.set(false);
      },
      error: () => {
        this.activeOccurrence.set(null);
        this.loading.set(false);
        this.errorMessage.set(
          'Não foi possível carregar o detalhe da ocorrência.',
        );
      },
    });
  }
}
