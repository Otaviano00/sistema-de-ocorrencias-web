import {CommonModule} from '@angular/common';
import {Component, inject, OnInit, signal} from '@angular/core';
import {
  AcompanhamentosApiService,
  OccurrenceFollowUp,
} from '../../core/services/acompanhamentos-api.service';
import {
  Monitoring,
  MonitoramentosApiService,
} from '../../core/services/monitoramentos-api.service';
import {SidebarComponent} from '../../shared/components/sidebar/sidebar.component';
import {AppHeaderComponent} from '../../shared/components/app-header/app-header.component';
import {apiErrorMessage} from '../../core/http/api-error';
import {AcompanhadasListComponent} from './components/acompanhadas-list/acompanhadas-list.component';
import {InfoAvisosCardComponent} from './components/info-avisos-card/info-avisos-card.component';
import {MeusMonitoramentosCardComponent} from './components/meus-monitoramentos-card/meus-monitoramentos-card.component';
import {NovoMonitoramentoCardComponent} from './components/novo-monitoramento-card/novo-monitoramento-card.component';
import {
  FollowUpsTab,
  TabsHeaderComponent,
} from './components/tabs-header/tabs-header.component';

@Component({
  selector: 'app-acompanhamentos-page',
  imports: [
    CommonModule,
    SidebarComponent,
    TabsHeaderComponent,
    AcompanhadasListComponent,
    NovoMonitoramentoCardComponent,
    MeusMonitoramentosCardComponent,
    InfoAvisosCardComponent,
    AppHeaderComponent,
  ],
  template: `
    <div
      class="flex min-h-dvh bg-gray-50 text-slate-800 lg:h-dvh lg:overflow-hidden"
    >
      <app-sidebar
        activeItem="acompanhamentos"
        class="hidden w-64 shrink-0 lg:block"
      />
      <div class="flex min-w-0 flex-1 flex-col lg:overflow-y-auto">
        <app-header
          activeItem="acompanhamentos"
          context="Acompanhamentos e alertas"
        />
        <main
          class="mx-auto flex w-full max-w-7xl flex-1 flex-col p-3 sm:p-6 lg:p-8"
        >
          <div class="mb-6">
            <span
              class="text-xs font-semibold uppercase tracking-wider text-emerald-700"
              >Sua participação</span
            >
            <h1 class="text-2xl font-bold text-slate-900">
              Fique por dentro das mudanças.
            </h1>
            <p class="mt-1 text-xs text-gray-500">
              Acompanhe ocorrências e monitore novos registros.
            </p>
          </div>
          <app-tabs-header
            [activeTab]="activeTab()"
            [occurrencesCount]="followUps().length"
            [monitoringsCount]="monitorings().length"
            (tabChange)="activeTab.set($event)"
          />
          @if (error()) {
            <p role="alert" class="mb-4 text-sm text-rose-700">{{ error() }}</p>
          }
          @if (activeTab() === 'occurrences') {
            <div class="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
              <div class="min-w-0 lg:col-span-2">
                <app-acompanhadas-list
                  [acompanhadas]="followUps()"
                  [cancelingId]="cancelingFollowUp()"
                  (cancelRequested)="cancelFollowUp($event)"
                />
              </div>
              <app-info-avisos-card />
            </div>
          } @else {
            <div class="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
              <div class="min-w-0 lg:col-span-2">
                <app-meus-monitoramentos-card
                  [monitoramentos]="monitorings()"
                  [cancelingId]="cancelingMonitoring()"
                  (cancelRequested)="cancelMonitoring($event)"
                />
              </div>
              <app-novo-monitoramento-card
                (monitoringCreated)="loadMonitorings()"
              />
            </div>
          }
        </main>
      </div>
    </div>
  `,
})
export class AcompanhamentosPageComponent implements OnInit {
  private readonly followUpsApi = inject(AcompanhamentosApiService);
  private readonly monitoringsApi = inject(MonitoramentosApiService);
  readonly activeTab = signal<FollowUpsTab>('occurrences');
  readonly followUps = signal<OccurrenceFollowUp[]>([]);
  readonly monitorings = signal<Monitoring[]>([]);
  readonly cancelingFollowUp = signal<number | null>(null);
  readonly cancelingMonitoring = signal<number | null>(null);
  readonly error = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loadFollowUps();
    this.loadMonitorings();
  }

  loadFollowUps(): void {
    this.followUpsApi.list().subscribe({
      next: items => this.followUps.set(items),
      error: error =>
        this.error.set(
          apiErrorMessage(
            error,
            'Não foi possível carregar as ocorrências acompanhadas.',
          ),
        ),
    });
  }

  loadMonitorings(): void {
    this.monitoringsApi.list().subscribe({
      next: items => this.monitorings.set(items),
      error: error =>
        this.error.set(
          apiErrorMessage(
            error,
            'Não foi possível carregar seus monitoramentos.',
          ),
        ),
    });
  }

  cancelFollowUp(occurrenceId: number): void {
    this.cancelingFollowUp.set(occurrenceId);
    this.error.set('');
    this.followUpsApi.cancel(occurrenceId).subscribe({
      next: () => {
        this.followUps.update(items =>
          items.filter(item => item.occurrenceId !== occurrenceId),
        );
        this.cancelingFollowUp.set(null);
      },
      error: error => {
        this.cancelingFollowUp.set(null);
        this.error.set(
          apiErrorMessage(
            error,
            'Não foi possível deixar de acompanhar a ocorrência.',
          ),
        );
      },
    });
  }

  cancelMonitoring(id: number): void {
    this.cancelingMonitoring.set(id);
    this.error.set('');
    this.monitoringsApi.cancel(id).subscribe({
      next: () => {
        this.monitorings.update(items => items.filter(item => item.id !== id));
        this.cancelingMonitoring.set(null);
      },
      error: error => {
        this.cancelingMonitoring.set(null);
        this.error.set(
          apiErrorMessage(error, 'Não foi possível cancelar o monitoramento.'),
        );
      },
    });
  }
}
