import {TestBed} from '@angular/core/testing';
import {LoginFormComponent} from './login-form.component';

describe('LoginFormComponent', () => {
  it('envia valores preenchidos pelo navegador mesmo sem evento de digitação', () => {
    const fixture = TestBed.createComponent(LoginFormComponent);
    fixture.detectChanges();
    const view = fixture.nativeElement as HTMLElement;
    const form = view.querySelector('form')!;
    const email = form.querySelector<HTMLInputElement>('#login-email')!;
    const password = form.querySelector<HTMLInputElement>('#login-password')!;
    const login = vi.fn();
    fixture.componentInstance.loginSubmit.subscribe(login);

    email.value = 'conta@example.test';
    password.value = 'senha-de-teste';
    form.dispatchEvent(new Event('submit', {cancelable: true}));

    expect(login).toHaveBeenCalledExactlyOnceWith({
      email: 'conta@example.test',
      password: 'senha-de-teste',
      rememberMe: false,
    });
  });
});
