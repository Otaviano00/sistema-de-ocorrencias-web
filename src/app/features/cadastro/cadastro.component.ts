import {HttpErrorResponse} from '@angular/common/http';
import {apiErrorMessage} from '../../core/http/api-error';
import {Component, inject, signal} from '@angular/core';
import {Router} from '@angular/router';
import {AuthApiService} from '../../core/services/auth-api.service';
import {SessionService} from '../../core/services/session.service';
import {BrandPanelComponent} from '../../shared/components/brand-panel/brand-panel.component';
import {
  RegisterFormComponent,
  RegisterPayload,
} from './components/register-form/register-form.component';

@Component({
  selector: 'app-cadastro-page',
  imports: [BrandPanelComponent, RegisterFormComponent],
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
            <app-register-form
              [submitting]="submitting()"
              (registerSubmit)="handleRegister($event)"
              (loginClick)="goToLogin()"
              (termsClick)="openTerms()"
              (privacyClick)="openPrivacy()"
              (helpClick)="openHelp()"
            />
          </div>
        </main>
        <div class="hidden lg:block h-4"></div>
      </div>
    </div>
  `,
})
export class CadastroPageComponent {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthApiService);
  private readonly session = inject(SessionService);
  readonly submitting = signal(false);
  readonly error = signal('');

  handleRegister(payload: RegisterPayload): void {
    if (this.submitting()) return;
    this.submitting.set(true);
    this.error.set('');
    this.auth
      .register({
        name: payload.fullName.trim(),
        email: payload.email,
        password: payload.password,
      })
      .subscribe({
        next: response => {
          this.session.start(response.accessToken, response.user, true);
          this.submitting.set(false);
          void this.router.navigate(['/mapa']);
        },
        error: error => {
          this.submitting.set(false);
          this.error.set(this.message(error));
        },
      });
  }

  goToLogin(): void {
    void this.router.navigate(['/login']);
  }
  goToMap(): void {
    void this.router.navigate(['/mapa']);
  }
  openTerms(): void {}
  openPrivacy(): void {}
  openHelp(): void {}

  private message(error: unknown): string {
    if (error instanceof HttpErrorResponse && error.status === 409)
      return 'Este email já está cadastrado.';
    return apiErrorMessage(
      error,
      'Não foi possível criar a conta. Confira os campos e tente novamente.',
    );
  }
}
