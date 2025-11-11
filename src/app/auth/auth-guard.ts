import { inject } from '@angular/core';
import { Router, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, CanActivateFn } from '@angular/router';
import { AuthService } from './auth';

export const AuthGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // Leer roles requeridos desde route.data.roles (puede ser string o string[])
  const rawRoles = route.data?.['roles'];
  const requiredRoles: string[] = Array.isArray(rawRoles)
    ? rawRoles.map(r => String(r).toUpperCase())
    : (rawRoles ? [String(rawRoles).toUpperCase()] : []);

  // Usuario actual (AuthService debe exponer isLoggedIn() y currentUser)
  const isLogged = typeof auth.isLoggedIn === 'function' ? auth.isLoggedIn() : !!auth.currentUser;
  const user = auth.currentUser;

  // No autenticado -> redirigir a login con returnUrl
  if (!isLogged || !user) {
    return router.parseUrl(`/login?returnUrl=${encodeURIComponent(state.url)}`);
  }

  // Si no hay roles requeridos, permitir acceso
  if (!requiredRoles.length) return true;

  // Normalizar rol del usuario y comprobar coincidencia
  const userRole = (user?.rolPrincipal || '').toString().toUpperCase();
  const allowed = requiredRoles.includes(userRole);

  if (allowed) return true;

  // No autorizado -> redirigir a home (puedes cambiar a una página 403)
  return router.parseUrl('/home');
};