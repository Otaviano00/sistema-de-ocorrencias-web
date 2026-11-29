import {TestBed} from '@angular/core/testing';
import {SessionService} from './session.service';

function jwt(role: string) {
  const encode = (value: object) =>
    btoa(JSON.stringify(value))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/, '');
  return `${encode({alg: 'HS256'})}.${encode({sub: 7, role})}.signature`;
}

describe('SessionService', () => {
  let service: SessionService;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SessionService);
  });

  it('starts logged out without a stored token', () => {
    expect(service.isAuthenticated()).toBe(false);
    expect(service.roleLabel()).toBe('Visitante');
  });

  it('persists token and role from login locally when requested', () => {
    service.start(jwt('MODERATOR'), undefined, true);
    expect(localStorage.getItem('access_token')).toBeTruthy();
    expect(sessionStorage.getItem('access_token')).toBeNull();
    expect(service.role()).toBe('MODERATOR');
    expect(service.roleLabel()).toBe('Moderador');
  });

  it('uses session storage for a temporary login', () => {
    service.start(jwt('CITIZEN'), undefined, false);
    expect(sessionStorage.getItem('access_token')).toBeTruthy();
    expect(localStorage.getItem('access_token')).toBeNull();
  });

  it('keeps registration profile details and logs out', () => {
    service.start(
      jwt('CITIZEN'),
      {id: 7, name: 'Ana Silva', email: 'ana@example.com', role: 'CITIZEN'},
      true,
    );
    expect(service.displayName()).toBe('Ana Silva');
    service.clear();
    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('access_token')).toBeNull();
  });
});
