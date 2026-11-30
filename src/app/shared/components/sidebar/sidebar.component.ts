import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {SessionService} from '../../../core/services/session.service';
import {RouterLink, RouterLinkActive} from '@angular/router';

export type NavItemId =
  | 'mapa'
  | 'registrar'
  | 'acompanhamentos'
  | 'estatisticas'
  | 'moderacao'
  | 'administracao';

interface NavItem {
  id: NavItemId;
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside
      class="flex h-full w-full flex-col justify-between gap-6 border-gray-200 bg-white p-4 lg:border-r"
    >
      <div>
        <div class="flex items-center gap-2.5 mb-8 px-2">
          <div
            class="bg-emerald-700 text-white w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm"
          >
            Z
          </div>
          <div>
            <span
              class="text-xl font-bold tracking-tight text-slate-900 block leading-none"
              >zelar</span
            >
            <span
              class="text-[10px] font-semibold text-gray-400 uppercase tracking-wider"
              >Cidade em comum</span
            >
          </div>
        </div>

        <div class="mb-6">
          <p
            class="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2 px-2"
          >
            Principal
          </p>
          <nav aria-label="Menu principal" class="space-y-1">
            @for (item of principalItems(); track item.id) {
              <a
                [routerLink]="item.route"
                (click)="navigationSelected.emit()"
                routerLinkActive="bg-emerald-50 text-emerald-800 font-semibold"
                [routerLinkActiveOptions]="{exact: false}"
                [attr.aria-current]="activeItem() === item.id ? 'page' : null"
                class="w-full flex items-center gap-3 min-h-11 px-3 py-2 lg:min-h-0 rounded-lg text-sm transition text-left cursor-pointer text-gray-600 hover:bg-gray-100"
              >
                <span aria-hidden="true">{{ item.icon }}</span>
                <span>{{ item.label }}</span>
              </a>
            }
          </nav>
        </div>

        @if (gestaoItems().length) {
          <div>
            <p
              class="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2 px-2"
            >
              Gestão
            </p>
            <nav aria-label="Menu de gestão" class="space-y-1">
              @for (item of gestaoItems(); track item.id) {
                <a
                  [routerLink]="item.route"
                  (click)="navigationSelected.emit()"
                  routerLinkActive="bg-emerald-50 text-emerald-800 font-semibold"
                  [routerLinkActiveOptions]="{exact: false}"
                  [attr.aria-current]="activeItem() === item.id ? 'page' : null"
                  class="w-full flex items-center gap-3 min-h-11 px-3 py-2 lg:min-h-0 rounded-lg text-sm transition text-left cursor-pointer text-gray-600 hover:bg-gray-100"
                >
                  <span aria-hidden="true">{{ item.icon }}</span>
                  <span>{{ item.label }}</span>
                </a>
              }
            </nav>
          </div>
        }
      </div>

      <div class="bg-emerald-50/70 p-4 rounded-xl border border-emerald-100">
        <p class="text-xs font-bold text-emerald-950 mb-1">
          Uma cidade melhor começa com você.
        </p>
        <p class="text-[11px] text-emerald-800 leading-relaxed">
          Registre. Acompanhe. Faça parte da mudança.
        </p>
      </div>
    </aside>
  `,
})
export class SidebarComponent {
  private readonly session = inject(SessionService);
  activeItem = input<NavItemId>('mapa');
  readonly navigationSelected = output<void>();

  principalItems = signal<NavItem[]>([
    {id: 'mapa', label: 'Mapa de ocorrências', icon: '🗺️', route: '/mapa'},
    {
      id: 'registrar',
      label: 'Registrar ocorrência',
      icon: '➕',
      route: '/registrar-ocorrencia',
    },
    {
      id: 'acompanhamentos',
      label: 'Acompanhamentos',
      icon: '🔔',
      route: '/acompanhamentos',
    },
    {
      id: 'estatisticas',
      label: 'Estatísticas',
      icon: '📊',
      route: '/estatisticas',
    },
  ]);

  gestaoItems = computed<NavItem[]>(() => {
    const role = this.session.role();
    if (role === 'CITIZEN' || role === null) return [];
    const moderation = {
      id: 'moderacao' as const,
      label: 'Moderação',
      icon: '🛡️',
      route: '/moderacao',
    };
    if (role === 'MODERATOR') return [moderation];
    return [
      moderation,
      {
        id: 'administracao',
        label: 'Administração',
        icon: '⚙️',
        route: '/administracao',
      },
    ];
  });
}
