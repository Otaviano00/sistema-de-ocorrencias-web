import {HttpErrorResponse} from '@angular/common/http';
import {Component, computed, inject, input, signal} from '@angular/core';
import {
  takeUntilDestroyed,
  toObservable,
  toSignal,
} from '@angular/core/rxjs-interop';
import {NavigationEnd, NavigationSkipped, Router} from '@angular/router';
import {catchError, filter, map, of, startWith, switchMap} from 'rxjs';
import {SidebarComponent} from '../../shared/components/sidebar/sidebar.component';
import {HeaderComponent} from './components/header/header.component';
import {MapViewComponent} from './components/map-view/map-view.component';
import {OccurrenceDetailComponent} from './components/occurrence-detail/occurrence-detail.component';
import {
  OccurrenceDetail,
  OccurrencePoint,
  OccurrencesService,
} from './occurrences.service';

type PointsState =
  {status: 'loading' | 'error'} | {status: 'ready'; points: OccurrencePoint[]};

type DetailState =
  | {status: 'unselected' | 'loading' | 'not-found' | 'error'}
  | {status: 'ready'; occurrence: OccurrenceDetail};

@Component({
  selector: 'app-mapa-page',
  imports: [
    SidebarComponent,
    HeaderComponent,
    MapViewComponent,
    OccurrenceDetailComponent,
  ],
  template: `
    <div class="relative flex h-dvh overflow-hidden bg-gray-50 text-slate-800">
      <app-sidebar
        id="map-navigation"
        activeItem="mapa"
        class="absolute inset-y-0 left-0 z-10 mt-12 overflow-y-auto lg:static lg:mt-0 lg:block"
        [class.hidden]="!menuOpen()"
      />

      <div class="flex min-w-0 flex-1 flex-col">
        <div
          class="flex h-12 shrink-0 items-center border-b border-gray-200 bg-white px-4 lg:hidden"
        >
          <button
            type="button"
            class="rounded-md px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-gray-100"
            aria-controls="map-navigation"
            [attr.aria-expanded]="menuOpen()"
            (click)="menuOpen.set(!menuOpen())"
          >
            Menu
          </button>
        </div>
        <app-header />

        <main class="flex-1 overflow-y-auto p-3 sm:p-6">
          <div class="grid grid-cols-1 gap-6 lg:h-full lg:grid-cols-3">
            <div class="flex min-w-0 flex-col lg:col-span-2">
              <app-map-view
                class="block flex-1"
                [points]="points()"
                [selectedId]="selectedId()"
                (occurrenceSelected)="selectOccurrence($event)"
              />
              @switch (pointsState().status) {
                @case ('loading') {
                  <p role="status" class="mt-2 text-sm text-slate-600">
                    Carregando ocorrências…
                  </p>
                }
                @case ('error') {
                  <p role="status" class="mt-2 text-sm text-red-700">
                    Não foi possível carregar os marcadores.
                  </p>
                }
                @case ('ready') {
                  @if (!points().length) {
                    <p role="status" class="mt-2 text-sm text-slate-600">
                      Nenhuma ocorrência para exibir no mapa.
                    </p>
                  }
                }
              }
            </div>

            <div class="min-w-0">
              @let detail = detailState();
              @if (detail.status === 'ready') {
                <app-occurrence-detail [ocorrencia]="detail.occurrence" />
              } @else {
                <div
                  role="status"
                  class="rounded-xl border border-gray-200 bg-white p-5 text-sm text-slate-600 shadow-sm"
                >
                  @switch (detail.status) {
                    @case ('unselected') {
                      Selecione um marcador para ver os detalhes da ocorrência.
                    }
                    @case ('loading') {
                      Carregando detalhes da ocorrência…
                    }
                    @case ('not-found') {
                      Ocorrência não encontrada.
                    }
                    @case ('error') {
                      Não foi possível carregar os detalhes da ocorrência.
                    }
                  }
                </div>
              }
            </div>
          </div>
        </main>
      </div>
    </div>
  `,
})
export class MapaPageComponent {
  private readonly router = inject(Router);
  private readonly occurrences = inject(OccurrencesService);

  readonly menuOpen = signal(false);
  readonly ocorrenciaId = input<string>();
  readonly selectedId = computed(() => {
    const value = this.ocorrenciaId();
    if (value === undefined) return undefined;

    const id = Number(value);
    return /^\d+$/.test(value) && id >= 1 && id <= 2_147_483_647 ? id : null;
  });

  readonly pointsState = toSignal(
    this.occurrences.list().pipe(
      map((points): PointsState => ({status: 'ready', points})),
      catchError(() => of<PointsState>({status: 'error'})),
    ),
    {initialValue: {status: 'loading'} as PointsState},
  );

  readonly points = computed(() => {
    const state = this.pointsState();
    return state.status === 'ready' ? state.points : [];
  });

  readonly detailState = toSignal(
    toObservable(this.selectedId).pipe(
      switchMap(id => {
        if (id === undefined) return of<DetailState>({status: 'unselected'});
        if (id === null) return of<DetailState>({status: 'not-found'});

        return this.occurrences.get(id).pipe(
          map((occurrence): DetailState => ({status: 'ready', occurrence})),
          startWith<DetailState>({status: 'loading'}),
          catchError((error: unknown) =>
            of<DetailState>({
              status:
                error instanceof HttpErrorResponse && error.status === 404
                  ? 'not-found'
                  : 'error',
            }),
          ),
        );
      }),
    ),
    {initialValue: {status: 'unselected'} as DetailState},
  );

  constructor() {
    this.router.events
      .pipe(
        filter(
          event =>
            event instanceof NavigationEnd ||
            event instanceof NavigationSkipped,
        ),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.menuOpen.set(false));
  }

  selectOccurrence(id: number) {
    void this.router.navigate(['/mapa', id]);
  }
}
