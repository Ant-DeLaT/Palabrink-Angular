import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { FirebaseCnUsers } from '../services/firebase-cn-users';
import { isPlatformBrowser } from '@angular/common';

export const authGuard: CanActivateFn = () => {
  const platformId = inject(PLATFORM_ID);
  const router = inject(Router);

  // En SSR no hay sesión de cliente; delega la comprobación al navegador tras hidratar
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  inject(FirebaseCnUsers);
  const auth = getAuth();

  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        unsubscribe();
        resolve(user ? true : router.parseUrl('/login'));
      },
      () => {
        unsubscribe();
        resolve(router.parseUrl('/login'));
      },
    );
  });
};
/*
POSIBLES CAUSAS DEL LOOP DE LOGIN

RECOMENDADO POR LA IA
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';
import { map, take } from 'rxjs';

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);

  return authState(auth).pipe(
    take(1), // Toma solo el primer estado y cierra la suscripción automáticamente; uso alternativo: first()
    map(user => {
      if (user) {
        return true;
      } else {
        // Redirige al login guardando la URL a la que intentaba acceder
        return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
      }
    })
  );
};
*/
