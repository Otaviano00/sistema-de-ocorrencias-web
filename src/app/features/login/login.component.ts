import {HttpErrorResponse} from '@angular/common/http';
import {Component, inject, signal} from '@angular/core';
import {Router} from '@angular/router';
import {AuthApiService} from '../../core/services/auth-api.service';
import {SessionService} from '../../core/services/session.service';
import {BrandPanelComponent} from '../../shared/components/brand-panel/brand-panel.component';
import {
  LoginCredentials,
  LoginFormComponent,
} from './components/login-form/login-form.component';

@Component({
  selector: 'app-login-page',
  imports: [BrandPanelComponent, LoginFormComponent],
  template: `
    <div
      class="min-h-screen bg-[#f9fbf9] text-slate-800 flex flex-col lg:flex-row"
    >
      <app-brand-panel />
      <div class="flex-1 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
        <div class="flex justify-end mb-8 lg:mb-0">
          <button
            type="button"
            (click)="goToMap()"
            class="text-xs font-medium text-gray-600"
          >
            ← Voltar ao mapa
          </button>
        </div>
        <main class="flex-1 flex items-center justify-center py-4">
          <div class="w-full max-w-md">
            @if (error()) {
              <p
                role="alert"
                class="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
              >
                {{ error() }}
              </p>
            }
            <app-login-form
              [submitting]="submitting()"
              (loginSubmit)="handleLogin($event)"
              (registerClick)="goToRegister()"
              (guestMapClick)="goToMap()"
            />
          </div>
        </main>
        <div class="hidden lg:block h-4"></div>
      </div>
    </div>
  `,
})
export class LoginPageComponent {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthApiService);
  private readonly session = inject(SessionService);
  readonly submitting = signal(false);
  readonly error = signal('');

  handleLogin(credentials: LoginCredentials): void {
    if (this.submitting()) return;
    this.submitting.set(true);
    this.error.set('');
    this.auth
      .login({email: credentials.email, password: credentials.password})
      .subscribe({
        next: response => {
          this.session.start(
            response.accessToken,
            undefined,
            credentials.rememberMe,
          );
          this.submitting.set(false);
          void this.router.navigate(['/mapa']);
        },
        error: error => {
          this.submitting.set(false);
          this.error.set(this.message(error));
        },
      });
  }

  goToRegister(): void {
    void this.router.navigate(['/cadastro']);
  }
  goToMap(): void {
    void this.router.navigate(['/mapa']);
  }

  private message(error: unknown): string {
    if (error instanceof HttpErrorResponse && error.status === 401)
      return 'Email ou senha incorretos.';
    return 'Não foi possível entrar. Tente novamente.';
  }
}
