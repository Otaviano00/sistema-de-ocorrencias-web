import {Component, computed, inject, OnInit, signal} from '@angular/core';
import {
  CreatedOccurrence,
  OccurrenceDetail,
  OccurrenceMarker,
  OcorrenciasApiService,
} from '../../core/services/ocorrencias-api.service';
import {SidebarComponent} from '../../shared/components/sidebar/sidebar.component';
import {AppHeaderComponent} from '../../shared/components/app-header/app-header.component';
import {apiErrorMessage} from '../../core/http/api-error';
import {ModerationDetailComponent} from './components/moderation-detail/moderation-detail.component';
import {ModerationMetricsComponent} from './components/moderation-metrics/moderation-metrics.component';
import {
  PendingTableComponent,
  ModerationRow,
} from './components/pending-table/pending-table.component';

@Component({
  selector: 'app-moderacao-page',
  imports: [
    SidebarComponent,
    ModerationMetricsComponent,
    PendingTableComponent,
    ModerationDetailComponent,
    AppHeaderComponent,
  ],
  template: `
    <div class="flex h-dvh bg-gray-50 text-slate-800 overflow-hidden">
      <app-sidebar
        activeItem="moderacao"
        class="hidden w-64 shrink-0 lg:block"
      />
      <div class="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <app-header activeItem="moderacao" context="Painel de moderação" />
        <main class="flex-1 p-8 max-w-7xl mx-auto w-full flex flex-col">
          <div class="mb-6">
            <span class="text-xs font-semibold text-emerald-700 uppercase"
              >Painel de moderação</span
            >
            <h1 class="text-2xl font-bold">Da análise à resolução.</h1>
            <p class="text-xs text-gray-500 mt-1">
              Valide registros e conclua problemas solucionados.
            </p>
          </div>
          @if (error()) {
            <p role="alert" class="text-sm text-rose-700 mb-4">{{ error() }}</p>
          }
          <app-moderation-metrics
            [pending]="occurrences().length"
            [validated]="validatedCount()"
          />
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 flex-1">
            <div class="lg:col-span-2">
              <app-pending-table
                [occurrences]="rows()"
                [selectedId]="selectedId()"
                (selected)="select($event)"
              />
            </div>
            <div>
              @if (detail(); as occurrence) {
                <app-moderation-detail
                  [ocorrencia]="occurrence"
                  [validated]="isValidated()"
                  [saving]="saving()"
                  (validate)="validate()"
                  (conclude)="conclude()"
                />
              }
            </div>
          </div>
        </main>
      </div>
    </div>
  `,
})
export class ModeracaoPageComponent implements OnInit {
  private readonly api = inject(OcorrenciasApiService);
  readonly occurrences = signal<OccurrenceMarker[]>([]);
  readonly detail = signal<OccurrenceDetail | null>(null);
  readonly selectedId = signal<number | null>(null);
  readonly validatedIds = signal<Set<number>>(new Set());
  readonly saving = signal(false);
  readonly error = signal('');
  readonly rows = signal<ModerationRow[]>([]);
  readonly validatedCount = computed(() => this.validatedIds().size);
  readonly isValidated = computed(() => {
    const id = this.selectedId();
    return id !== null && this.validatedIds().has(id);
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.error.set('');
    this.api.list().subscribe({
      next: occurrences => {
        const pending = occurrences.filter(item => item.status === 'PENDING');
        this.occurrences.set(pending);
        pending.forEach(marker => this.loadRow(marker));
        if (pending[0]) this.select(pending[0].id);
      },
      error: error =>
        this.error.set(
          apiErrorMessage(error, 'Não foi possível carregar as ocorrências.'),
        ),
    });
  }

  select(id: number): void {
    this.selectedId.set(id);
    this.api.getById(id).subscribe({
      next: detail => this.detail.set(detail),
      error: error => {
        this.detail.set(null);
        this.error.set(
          apiErrorMessage(
            error,
            'Não foi possível carregar a ocorrência selecionada.',
          ),
        );
      },
    });
  }

  validate(): void {
    this.moderate(
      id => this.api.validate(id),
      'validar',
      occurrence => {
        this.validatedIds.update(ids => new Set(ids).add(occurrence.id));
      },
    );
  }

  conclude(): void {
    this.moderate(
      id => this.api.conclude(id),
      'concluir',
      occurrence => {
        this.occurrences.update(items =>
          items.filter(item => item.id !== occurrence.id),
        );
        this.rows.update(items =>
          items.filter(item => item.id !== occurrence.id),
        );
        this.detail.set(null);
      },
    );
  }

  private moderate(
    operation: (id: number) => ReturnType<typeof this.api.validate>,
    verb: string,
    success: (occurrence: CreatedOccurrence) => void,
  ): void {
    const id = this.selectedId();
    if (id === null || this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    operation(id).subscribe({
      next: occurrence => {
        this.saving.set(false);
        success(occurrence);
      },
      error: error => {
        this.saving.set(false);
        this.error.set(
          apiErrorMessage(error, `Não foi possível ${verb} a ocorrência.`),
        );
      },
    });
  }

  private loadRow(marker: OccurrenceMarker): void {
    this.api.getById(marker.id).subscribe({
      next: detail =>
        this.rows.update(rows =>
          [
            ...rows.filter(row => row.id !== detail.id),
            {
              id: detail.id,
              title: `Ocorrência #${detail.id}`,
              category: detail.category,
              region: detail.region,
              status: detail.status,
              validated: this.validatedIds().has(detail.id),
            },
          ].sort((a, b) => b.id - a.id),
        ),
      error: error =>
        this.error.set(
          apiErrorMessage(
            error,
            'Não foi possível carregar todos os detalhes.',
          ),
        ),
    });
  }
}
