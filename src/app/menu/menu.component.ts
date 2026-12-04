import { Component, OnInit } from '@angular/core';
import { Opcion } from '../security/opcion';
import { TokenService } from '../security/token.service';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterModule } from '@angular/router';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';

interface GrupoMenu {
  id: string;
  titulo: string;
  icono: string;
  opciones: Opcion[];
}

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    RouterLink,
    RouterLinkActive,
    MatIconModule,
    MatButtonModule,
    MatExpansionModule
  ],
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css']
})
export class MenuComponent implements OnInit {
  rutaInicio = '/index';

  // HU32 - Acceso a la IA de riesgo de morosidad
  esAdministrativo = false;

  isLogged = false;

  // Solo se guardan los grupos que tienen al menos una opción
  grupos: GrupoMenu[] = [];

  constructor(
    private tokenService: TokenService,
    private router: Router
  ) {}

  ngOnInit() {

    this.isLogged = !!this.tokenService.getToken();
    const roles = this.tokenService.getAuthorities()
    .map(rol => rol.toUpperCase().replace(/^ROLE_/, ''));

    const esPortal = roles.includes('PROPIETARIO') || roles.includes('INQUILINO');

    this.rutaInicio = esPortal? '/dashboardPortal' : '/index';

    this.esAdministrativo = ['ADMIN', 'JEFE', 'ASISTENTE'].some(r => roles.includes(r));

    const opciones = [...this.tokenService.getOpciones()].filter(x => x.ruta !== 'registraCuota');

    console.log('Opciones del usuario:', opciones);

    const definicion = [
  {
    id: 'Registros',
    titulo: 'Registros',
    icono: 'edit_note',
    tipo: 1
  },
  {
    id: 'Consultas',
    titulo: 'Consultas',
    icono: 'search',
    tipo: 2
  },
  {
    id: 'Reportes',
    titulo: 'Reportes',
    icono: 'bar_chart',
    tipo: 4
  },
  {
    id: 'MiPortal',
    titulo: 'Mi portal',
    icono: 'home',
    tipo: 5
  }
];

    this.grupos = definicion
      .map(d => ({
        id: d.id,
        titulo: d.titulo,
        icono: d.icono,
        opciones: opciones.filter(
          x => Number(x.tipo) === d.tipo
        )
      }))
      .filter(g => g.opciones.length > 0);

    console.log('Menú actualizado:', this.grupos);

  }

  formatoNombre(nombre?: string): string {

    return (nombre ?? '')
      .replace(/([a-záéíóú])([A-Z])/g, '$1 $2');

  }

  onLogOut(): void {

    console.log('Cerrando sesión');

    this.tokenService.logOut();

    // El mensaje sobrevive al reload
    sessionStorage.setItem(
      'mensajeLogin',
      'Ha salido de sesión'
    );

    this.router.navigate(['/login'])
      .then(() => window.location.reload());

  }

}