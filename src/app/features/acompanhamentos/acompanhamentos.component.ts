import {CommonModule} from '@angular/common';
import {Component, inject, OnInit, signal} from '@angular/core';
import {
  Monitoring,
  MonitoramentosApiService,
} from '../../core/services/monitoramentos-api.service';
import {SidebarComponent} from '../../shared/components/sidebar/sidebar.component';
import {AcompanhadasListComponent} from './components/acompanhadas-list/acompanhadas-list.component';
import {InfoAvisosCardComponent} from './components/info-avisos-card/info-avisos-card.component';
import {MeusMonitoramentosCardComponent} from './components/meus-monitoramentos-card/meus-monitoramentos-card.component';
import {NovoMonitoramentoCardComponent} from './components/novo-monitoramento-card/novo-monitoramento-card.component';
import {TabsHeaderComponent} from './components/tabs-header/tabs-header.component';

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
  ],
  template: `
    <div class="flex h-screen bg-gray-50 text-slate-800 overflow-hidden">
      <app-sidebar activeItem="acompanhamentos" />
      <div class="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header
          class="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0"
        >
          <div class="flex items-center gap-4 text-sm text-gray-600">
            <span class="font-medium text-slate-900">📍 Brasília, DF</span
            ><span>Plataforma de participação cidadã</span>
          </div>
          <span
            class="bg-gray-100 text-slate-800 text-xs font-medium px-3 py-2 rounded-lg"
            >Minha conta • Cidadão</span
          >
        </header>
        <main class="flex-1 p-8 max-w-7xl mx-auto w-full flex flex-col">
          <div class="mb-6">
            <span
              class="text-xs font-semibold text-emerald-700 uppercase tracking-wider"
              >Sua participação</span
            >
            <h1 class="text-2xl font-bold text-slate-900">
              Fique por dentro das mudanças.
            </h1>
            <p class="text-xs text-gray-500 mt-1">
              Escolha quais novas ocorrências deseja receber por e-mail.
            </p>
          </div>
          <app-tabs-header />
          @if (error()) {
            <p role="alert" class="text-sm text-rose-700 mb-4">{{ error() }}</p>
          }
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div class="lg:col-span-2"><app-acompanhadas-list /></div>
            <div>
              <app-novo-monitoramento-card (monitoringCreated)="load()" />
            </div>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div class="lg:col-span-2">
              <app-meus-monitoramentos-card [monitoramentos]="monitorings()" />
            </div>
            <div><app-info-avisos-card /></div>
          </div>
        </main>
      </div>
    </div>
  `,
})
export class AcompanhamentosPageComponent implements OnInit {
  private readonly api = inject(MonitoramentosApiService);
  readonly monitorings = signal<Monitoring[]>([]);
  readonly error = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.error.set('');
    this.api.list().subscribe({
      next: monitorings => this.monitorings.set(monitorings),
      error: () =>
        this.error.set('Não foi possível carregar seus monitoramentos.'),
    });
  }
}
