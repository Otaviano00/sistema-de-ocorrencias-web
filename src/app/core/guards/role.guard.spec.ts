import {TestBed} from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
} from '@angular/router';
import {SessionService, UserRole} from '../services/session.service';
import {roleGuard} from './role.guard';

function runGuard(role: UserRole | null, allowedRoles: UserRole[]) {
  const session = {role: () => role};
  TestBed.configureTestingModule({
    providers: [
      {provide: SessionService, useValue: session},
      {provide: Router, useValue: {createUrlTree: vi.fn(() => 'redirect')}},
    ],
  });
  const route = {
    data: {roles: allowedRoles},
  } as unknown as ActivatedRouteSnapshot;
  return TestBed.runInInjectionContext(() =>
    roleGuard(route, {} as RouterStateSnapshot),
  );
}

describe('roleGuard', () => {
  it('allows administrator access to management pages', () => {
    expect(runGuard('ADMIN', ['ADMIN'])).toBe(true);
  });

  it('redirects moderators away from administrator-only pages', () => {
    expect(runGuard('MODERATOR', ['ADMIN'])).toBe('redirect');
  });

  it('allows moderators to access moderation', () => {
    expect(runGuard('MODERATOR', ['MODERATOR', 'ADMIN'])).toBe(true);
  });
});
