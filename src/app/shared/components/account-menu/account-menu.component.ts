import {Component, inject} from '@angular/core';
import {Router} from '@angular/router';
import {SessionService} from '../../../core/services/session.service';

@Component({
  selector: 'app-account-menu',
  template: `
    @if (session.isAuthenticated()) {
      <div class="flex items-center gap-1 sm:gap-3">
        <div class="max-w-20 text-right sm:max-w-48">
          <p
            class="truncate text-xs font-semibold text-slate-900"
            [title]="session.displayName()"
          >
            {{ session.displayName() }}
          </p>
          <p class="truncate text-[11px] text-emerald-800">
            {{ session.roleLabel() }}
          </p>
        </div>
        <button
          type="button"
          (click)="logout()"
          class="min-h-11 rounded-lg bg-gray-100 px-3 lg:min-h-0 py-2 text-xs font-medium text-slate-800 hover:bg-gray-200"
        >
          Sair
        </button>
      </div>
    } @else {
      <div class="flex items-center gap-1 sm:gap-2">
        <button
          type="button"
          (click)="goTo('/login')"
          class="min-h-11 rounded-lg bg-emerald-700 px-2.5 sm:px-4 lg:min-h-0 py-2 text-sm font-medium text-white hover:bg-emerald-800"
        >
          Entrar
        </button>
        <button
          type="button"
          (click)="goTo('/cadastro')"
          class="min-h-11 rounded-lg bg-gray-100 px-2.5 sm:px-4 lg:min-h-0 py-2 text-sm font-medium text-slate-800 hover:bg-gray-200"
        >
          Criar conta
        </button>
      </div>
    }
  `,
})
export class AccountMenuComponent {
  readonly session = inject(SessionService);
  private readonly router = inject(Router);

  goTo(route: string): void {
    void this.router.navigate([route]);
  }

  logout(): void {
    this.session.clear();
    void this.router.navigate(['/mapa']);
  }
}
