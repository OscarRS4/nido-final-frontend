import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TokenService } from './token.service';

import Swal from 'sweetalert2';

export const permisosGuard: CanActivateFn = (route, state) => {

    const tokenService = inject(TokenService);
    const router = inject(Router);

    const token = tokenService.getToken();
    const payload = tokenService.getPayload();

    // VALIDAR SESIÓN

    if (!token || !payload) {

        tokenService.logOut();

        return router.createUrlTree(['/login']);
    }

    // VALIDAR EXPIRACIÓN

    if (!payload.exp || payload.exp * 1000 <= Date.now()) {

        tokenService.logOut();

        return router.createUrlTree(['/login']);
    }

    // OBTENER ROLES

    const roles = tokenService.getAuthorities()
        .map(rol => rol.toUpperCase().replace(/^ROLE_/, ''));

    const esPortal = roles.includes('PROPIETARIO')
                  || roles.includes('INQUILINO');

    const esAdministrativo = roles.includes('ADMIN')
                          || roles.includes('JEFE')
                          || roles.includes('ASISTENTE');

    const inicio = esPortal
        ? '/dashboardPortal'
        : '/index';

    const ruta = route.routeConfig?.path ?? '';

    // DASHBOARD ADMINISTRATIVO

    if (ruta === 'index') {

        if (esPortal) {
            return router.createUrlTree(['/dashboardPortal']);
        }

        if (esAdministrativo) {
            return true;
        }

        return router.createUrlTree(['/login']);
    }

    // DASHBOARD PERSONALIZADO

    if (ruta === 'dashboardPortal') {

        if (esPortal) {
            return true;
        }

        if (esAdministrativo) {
            return router.createUrlTree(['/index']);
        }

        return router.createUrlTree(['/login']);
    }

    // HU32 - IA DE RIESGO DE MOROSIDAD (ADMIN, JEFE y ASISTENTE, sin depender de la tabla opcion)

    if (ruta === 'riesgoMorosidad') {

        if (esAdministrativo) {
            return true;
        }

        return router.createUrlTree([inicio]);
    }

    // VALIDAR PERMISOS DE LOS MÓDULOS

    const opciones = tokenService.getOpciones();

    const tienePermiso = opciones.some(
        opcion => opcion.ruta === ruta
    );

    if (tienePermiso) {
        return true;
    }

    Swal.fire({
        icon: 'warning',
        title: 'Acceso denegado',
        text: 'No tienes permisos para acceder a este módulo.',
        confirmButtonColor: '#0D3D4C'
    });

    return router.createUrlTree([inicio]);

};