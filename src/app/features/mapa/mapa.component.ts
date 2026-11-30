import {HttpErrorResponse} from '@angular/common/http';
import {DOCUMENT, NgTemplateOutlet} from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {toObservable, toSignal} from '@angular/core/rxjs-interop';
import {Router} from '@angular/router';
import {catchError, map, of, startWith, switchMap} from 'rxjs';
import {SidebarComponent} from '../../shared/components/sidebar/sidebar.component';
import {AppHeaderComponent} from '../../shared/components/app-header/app-header.component';
import {PaginationComponent} from '../../shared/components/pagination/pagination.component';
import {apiErrorMessage} from '../../core/http/api-error';
import {paginate} from '../../core/pagination/pagination';
import {MapViewComponent} from './components/map-view/map-view.component';
import {OccurrenceDetailComponent} from './components/occurrence-detail/occurrence-detail.component';
import {
  OccurrenceDetail,
  OccurrencePoint,
  OccurrencesService,
} from './occurrences.service';

type PointsState =
  | {status: 'loading'}
  | {status: 'error'; message: string}
  | {status: 'ready'; points: OccurrencePoint[]};

type DetailState =
  | {status: 'unselected' | 'loading' | 'not-found'}
  | {status: 'error'; message: string}
  | {status: 'ready'; occurrence: OccurrenceDetail};

@Component({
  selector: 'app-mapa-page',
  imports: [
    SidebarComponent,
    AppHeaderComponent,
    PaginationComponent,
    MapViewComponent,
    OccurrenceDetailComponent,
    NgTemplateOutlet,
  ],
  template: `
    <div class="flex h-dvh overflow-hidden bg-gray-50 text-slate-800">
      <app-sidebar activeItem="mapa" class="hidden w-64 shrink-0 lg:block" />

      <div class="flex min-w-0 flex-1 flex-col">
        <app-header activeItem="mapa" context="Mapa de ocorrências" />

        <main class="flex-1 overflow-y-auto p-3 sm:p-6">
          <div class="grid grid-cols-1 gap-6 lg:h-full lg:grid-cols-3">
            <div class="flex min-w-0 flex-col lg:col-span-2">
              <app-map-view
                class="block flex-1"
                [points]="visiblePoints()"
                [selectedId]="selectedId()"
                (occurrenceSelected)="selectOccurrence($event)"
              />
              <app-pagination
                [page]="page()"
                [pageSize]="pageSize"
                [total]="points().length"
                (pageChange)="page.set($event)"
              />
              @switch (pointsState().status) {
                @case ('loading') {
                  <p role="status" class="mt-2 text-sm text-slate-600">
                    Carregando ocorrências…
                  </p>
                }
                @case ('error') {
                  <p role="status" class="mt-2 text-sm text-red-700">
                    {{ pointsError() }}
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

            @if (!compact()) {
              <div class="min-w-0">
                <ng-container [ngTemplateOutlet]="occurrenceDetail" />
              </div>
            }
          </div>
        </main>
      </div>
    </div>

    @if (compact()) {
      <dialog
        #detailDialog
        aria-labelledby="map-detail-title"
        class="fixed inset-x-0 bottom-0 m-0 mt-auto max-h-[85dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-2xl bg-white text-slate-800 backdrop:bg-slate-900/40"
        (cancel)="$event.preventDefault(); closeOccurrence()"
      >
        <div>
          <div
            class="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-2"
          >
            <h2 id="map-detail-title" class="text-sm font-semibold">
              Detalhes da ocorrência
            </h2>
            <button
              type="button"
              class="min-h-11 rounded-lg bg-gray-100 px-3 text-sm font-semibold hover:bg-gray-200"
              autofocus
              (click)="closeOccurrence()"
            >
              Fechar
            </button>
          </div>
          <ng-container [ngTemplateOutlet]="occurrenceDetail" />
        </div>
      </dialog>
    }

    <ng-template #occurrenceDetail>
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
              {{ detail.message }}
            }
          }
        </div>
      }
    </ng-template>
  `,
})
export class MapaPageComponent {
  private readonly router = inject(Router);
  private readonly occurrences = inject(OccurrencesService);

  protected readonly compact = signal(false);
  private readonly detailDialog =
    viewChild<ElementRef<HTMLDialogElement>>('detailDialog');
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
      catchError(error =>
        of<PointsState>({
          status: 'error',
          message: apiErrorMessage(
            error,
            'Não foi possível carregar os marcadores.',
          ),
        }),
      ),
    ),
    {initialValue: {status: 'loading'} as PointsState},
  );

  readonly points = computed(() => {
    const state = this.pointsState();
    return state.status === 'ready' ? state.points : [];
  });
  readonly pointsError = computed(() => {
    const state = this.pointsState();
    return state.status === 'error' ? state.message : '';
  });
  readonly page = signal(1);
  readonly pageSize = 20;
  readonly visiblePoints = computed(() =>
    paginate(this.points(), this.page(), this.pageSize),
  );

  readonly detailState = toSignal(
    toObservable(this.selectedId).pipe(
      switchMap(id => {
        if (id === undefined) return of<DetailState>({status: 'unselected'});
        if (id === null) return of<DetailState>({status: 'not-found'});

        return this.occurrences.get(id).pipe(
          map((occurrence): DetailState => ({status: 'ready', occurrence})),
          startWith<DetailState>({status: 'loading'}),
          catchError((error: unknown) =>
            of<DetailState>(
              error instanceof HttpErrorResponse && error.status === 404
                ? {status: 'not-found'}
                : {
                    status: 'error',
                    message: apiErrorMessage(
                      error,
                      'Não foi possível carregar os detalhes da ocorrência.',
                    ),
                  },
            ),
          ),
        );
      }),
    ),
    {initialValue: {status: 'unselected'} as DetailState},
  );

  constructor() {
    const viewport =
      inject(DOCUMENT).defaultView?.matchMedia?.('(width < 64rem)');
    if (viewport) {
      this.compact.set(viewport.matches);
      const updateLayout = (event: MediaQueryListEvent) =>
        this.compact.set(event.matches);
      viewport.addEventListener('change', updateLayout);
      inject(DestroyRef).onDestroy(() =>
        viewport.removeEventListener('change', updateLayout),
      );
    }

    afterRenderEffect(() => {
      const dialog = this.detailDialog()?.nativeElement;
      if (!dialog) return;

      if (this.selectedId() === undefined) {
        if (dialog.open) dialog.close();
      } else if (!dialog.open) {
        dialog.showModal();
      }
    });
  }

  selectOccurrence(id: number): void {
    void this.router.navigate(['/mapa', id]);
  }

  closeOccurrence(): void {
    void this.router.navigate(['/mapa'], {replaceUrl: true});
  }
}
