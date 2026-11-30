import {HttpErrorResponse} from '@angular/common/http';
import {apiErrorMessage} from '../../core/http/api-error';
import {Component, inject, signal} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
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
      class="min-h-dvh bg-[#f9fbf9] text-slate-800 flex flex-col lg:flex-row"
    >
      <app-brand-panel />
      <div
        class="flex min-w-0 flex-1 flex-col px-4 pb-6 sm:px-8 sm:pb-8 lg:justify-between lg:p-10"
      >
        <div class="flex justify-end lg:mb-0">
          <button
            type="button"
            (click)="goToMap()"
            class="min-h-11 px-2 text-sm font-medium text-gray-600"
          >
            ← Voltar ao mapa
          </button>
        </div>
        <main
          class="flex flex-1 items-start justify-center pb-4 lg:items-center lg:py-4"
        >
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
  private readonly route = inject(ActivatedRoute);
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
          const destination =
            this.route.snapshot.queryParamMap.get('continuar') === 'registro'
              ? '/registrar-ocorrencia'
              : '/mapa';
          void this.router.navigate([destination]);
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
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'Não foi possível conectar ao Zelar. Verifique sua conexão e tente novamente.';
      }
      if (error.status === 401) {
        return 'E-mail ou senha do Zelar incorretos. Use a mesma conta de app.otav.com.br.';
      }
    }
    return apiErrorMessage(error, 'Não foi possível entrar. Tente novamente.');
  }
}
