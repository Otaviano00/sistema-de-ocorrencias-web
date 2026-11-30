import {Component, input, output, signal} from '@angular/core';

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

@Component({
  selector: 'app-login-form',
  template: `
    <div class="w-full max-w-md mx-auto">
      <span
        class="text-xs font-bold text-emerald-800 uppercase tracking-wider block mb-2"
      >
        Bem-vindo ao Zelar
      </span>
      <h1
        class="text-2xl font-extrabold sm:text-3xl text-slate-900 tracking-tight mb-2"
      >
        Bom ter você por aqui.
      </h1>
      <p class="mb-5 text-sm text-gray-500 sm:mb-8">
        Entre para registrar ocorrências e acompanhar melhorias na sua cidade.
      </p>

      <form
        (submit)="onSubmit($event, email.value, password.value)"
        class="space-y-5"
      >
        <!-- E-mail -->
        <div class="flex flex-col gap-1.5">
          <label for="login-email" class="text-xs font-bold text-slate-800">
            E-mail
          </label>
          <input
            #email
            id="login-email"
            name="email"
            type="email"
            autocomplete="username"
            autocapitalize="none"
            spellcheck="false"
            placeholder="seuemail@exemplo.com"
            required
            class="bg-white border border-gray-200 min-h-11 rounded-lg px-3.5 py-2.5 text-base text-slate-900 lg:text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 transition"
          />
        </div>

        <!-- Senha -->
        <div class="flex flex-col gap-1.5">
          <label for="login-password" class="text-xs font-bold text-slate-800">
            Senha
          </label>
          <div class="relative flex items-center">
            <input
              #password
              id="login-password"
              name="password"
              autocomplete="current-password"
              [type]="showPassword() ? 'text' : 'password'"
              placeholder="Digite sua senha"
              required
              class="w-full bg-white border border-gray-200 min-h-11 rounded-lg py-2.5 pr-12 pl-3.5 text-base text-slate-900 lg:text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 transition"
            />
            <button
              type="button"
              (click)="togglePasswordVisibility()"
              [attr.aria-label]="
                showPassword() ? 'Ocultar senha' : 'Mostrar senha'
              "
              class="absolute right-0 flex size-11 items-center justify-center rounded-lg text-sm text-gray-500 hover:text-gray-700 focus-visible:outline-emerald-700"
            >
              @if (showPassword()) {
                <span>🙈</span>
              } @else {
                <span>👁️</span>
              }
            </button>
          </div>
        </div>

        <!-- Manter conectada -->
        <label
          class="flex items-center gap-2.5 text-xs text-gray-600 cursor-pointer select-none pt-0.5"
        >
          <input
            type="checkbox"
            [checked]="rememberMe()"
            (change)="rememberMe.set(readCheckedValue($event))"
            class="w-4 h-4 rounded border-gray-300 text-emerald-700 focus:ring-emerald-700"
          />
          <span>Manter minha conta conectada</span>
        </label>

        <!-- Botão Principal -->
        <button
          type="submit"
          [disabled]="submitting()"
          class="w-full bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white font-semibold py-3 px-4 rounded-lg text-sm shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{{
            submitting() ? 'Entrando...' : 'Entrar na minha conta'
          }}</span>
          @if (!submitting()) {
            <span aria-hidden="true">→</span>
          }
        </button>
      </form>

      <!-- Link Criar Conta -->
      <p class="text-xs text-center text-gray-500 mt-5">
        Ainda não tem conta?
        <button
          type="button"
          (click)="registerClick.emit()"
          class="font-semibold text-emerald-800 hover:text-emerald-900 underline-offset-2 hover:underline cursor-pointer ml-0.5"
        >
          Criar minha conta
        </button>
      </p>

      <!-- Divisor -->
      <div class="flex items-center gap-3 my-6">
        <div class="h-px bg-gray-200 flex-1"></div>
        <span class="text-xs text-gray-400">ou explore sem entrar</span>
        <div class="h-px bg-gray-200 flex-1"></div>
      </div>

      <!-- Botão Consultar Mapa -->
      <button
        type="button"
        (click)="guestMapClick.emit()"
        class="w-full bg-white hover:bg-gray-50 border border-gray-200 text-emerald-800 font-semibold py-2.5 px-4 rounded-lg text-sm transition cursor-pointer"
      >
        Consultar mapa sem entrar
      </button>
    </div>
  `,
})
export class LoginFormComponent {
  submitting = input(false);
  rememberMe = signal(false);
  showPassword = signal(false);

  loginSubmit = output<LoginCredentials>();
  registerClick = output<void>();
  guestMapClick = output<void>();

  togglePasswordVisibility() {
    this.showPassword.update(current => !current);
  }

  onSubmit(event: Event, email: string, password: string): void {
    event.preventDefault();
    this.loginSubmit.emit({
      email: email.trim(),
      password,
      rememberMe: this.rememberMe(),
    });
  }

  protected readCheckedValue(event: Event): boolean {
    return (event.target as HTMLInputElement).checked;
  }
}
