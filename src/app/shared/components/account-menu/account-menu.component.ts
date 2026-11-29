import {Component, inject} from '@angular/core';
import {Router} from '@angular/router';
import {SessionService} from '../../../core/services/session.service';

@Component({
  selector: 'app-account-menu',
  template: `
    @if (session.isAuthenticated()) {
      <div class="flex items-center gap-3">
        <div class="text-right">
          <p class="text-xs font-semibold text-slate-900">
            {{ session.displayName() }}
          </p>
          <p class="text-[11px] text-emerald-800">{{ session.roleLabel() }}</p>
        </div>
        <button
          type="button"
          (click)="logout()"
          class="rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-gray-200"
        >
          Sair
        </button>
      </div>
    } @else {
      <div class="flex items-center gap-2">
        <button
          type="button"
          (click)="goTo('/login')"
          class="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
        >
          Entrar
        </button>
        <button
          type="button"
          (click)="goTo('/cadastro')"
          class="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-gray-200"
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
