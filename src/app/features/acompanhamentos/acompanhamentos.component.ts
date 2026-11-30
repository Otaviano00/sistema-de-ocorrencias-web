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
import {AccountMenuComponent} from '../../shared/components/account-menu/account-menu.component';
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
    AccountMenuComponent,
  ],
  template: `
    <div class="flex h-screen overflow-hidden bg-gray-50 text-slate-800">
      <app-sidebar activeItem="acompanhamentos" />
      <div class="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <header
          class="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-8"
        >
          <div class="flex items-center gap-4 text-sm text-gray-600">
            <span class="font-medium text-slate-900">📍 Brasília, DF</span
            ><span>Plataforma de participação cidadã</span>
          </div>
          <app-account-menu />
        </header>
        <main class="mx-auto flex w-full max-w-7xl flex-1 flex-col p-8">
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
            <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div class="lg:col-span-2">
                <app-acompanhadas-list
                  [acompanhadas]="followUps()"
                  [cancelingId]="cancelingFollowUp()"
                  (cancelRequested)="cancelFollowUp($event)"
                />
              </div>
              <app-info-avisos-card />
            </div>
          } @else {
            <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div class="lg:col-span-2">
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
      error: () =>
        this.error.set(
          'Não foi possível carregar as ocorrências acompanhadas.',
        ),
    });
  }

  loadMonitorings(): void {
    this.monitoringsApi.list().subscribe({
      next: items => this.monitorings.set(items),
      error: () =>
        this.error.set('Não foi possível carregar seus monitoramentos.'),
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
      error: () => {
        this.cancelingFollowUp.set(null);
        this.error.set('Não foi possível deixar de acompanhar a ocorrência.');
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
      error: () => {
        this.cancelingMonitoring.set(null);
        this.error.set('Não foi possível cancelar o monitoramento.');
      },
    });
  }
}
