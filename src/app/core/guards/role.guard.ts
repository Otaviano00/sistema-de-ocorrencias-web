import {inject} from '@angular/core';
import {CanActivateFn, Router} from '@angular/router';
import {SessionService, UserRole} from '../services/session.service';

export const roleGuard: CanActivateFn = route => {
  const role = inject(SessionService).role();
  const allowedRoles = route.data['roles'] as UserRole[];
  if (role && allowedRoles.includes(role)) return true;
  return inject(Router).createUrlTree(['/login']);
};
