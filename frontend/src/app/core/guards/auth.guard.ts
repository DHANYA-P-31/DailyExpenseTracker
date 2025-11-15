import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  let token: string | null = null;
  try {
    const hasWindow = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
    token = hasWindow ? window.localStorage.getItem('token') : null;
  } catch (e) {
    token = null;
  }
  if (!token) {
    router.navigate(['/login']);
    return false;
  }
  return true;
};
