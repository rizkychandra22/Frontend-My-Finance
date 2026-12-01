import { inject } from '@angular/core';
import { CanActivateFn, RedirectCommand, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { FinanceService } from '../services/finance.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isLoggedIn()) {
    return true;
  }
  return new RedirectCommand(router.createUrlTree(['/login']), {
    skipLocationChange: true
  });
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const finance = inject(FinanceService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) {
    return true;
  }
  return new RedirectCommand(router.createUrlTree(['/' + finance.currentRoute()]), {
    skipLocationChange: true
  });
};

export const restoreRouteGuard: CanActivateFn = () => {
  const finance = inject(FinanceService);
  const router = inject(Router);
  return new RedirectCommand(router.createUrlTree(['/' + finance.currentRoute()]), {
    skipLocationChange: true
  });
};
