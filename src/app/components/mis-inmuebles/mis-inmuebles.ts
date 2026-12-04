import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { finalize } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import Swal from 'sweetalert2';

import { MenuComponent } from '../../menu/menu.component';
import { TablaPortal } from '../tabla-portal/tabla-portal';
import { PortalService } from '../../services/portal-service';
import { PortalInmueble } from '../../models/portal';

@Component({
    selector: 'app-mis-inmuebles',
    standalone: true,
    imports: [
        MenuComponent,
        TablaPortal,
        MatIconModule
    ],
    templateUrl: './mis-inmuebles.html',
    styleUrl: './mis-inmuebles.css'
})
export class MisInmuebles implements OnInit {

    datos: PortalInmueble[] = [];
    cargando = false;

    columnas = [
        {campo:'idInmueble',titulo:'ID'},
{campo:'tipoInmueble',titulo:'Tipo'},
{campo:'direccion',titulo:'Dirección'},
{campo:'distrito',titulo:'Distrito'},
{campo:'area',titulo:'Área m²'},
{campo:'habitaciones',titulo:'Habitaciones'},
{campo:'precio',titulo:'Alquiler',tipo:'moneda'},
{campo:'estado',titulo:'Estado',tipo:'estado'}
    ];

    constructor(
        private portalService: PortalService,
        private cdr: ChangeDetectorRef
    ) {}

    ngOnInit(): void {

        this.cargando = true;

        this.portalService.misInmuebles()
            .pipe(finalize(() => {
                this.cargando = false;
                this.cdr.detectChanges();
            }))
            .subscribe({
                next: data => {
                    this.datos = data;
                },
                error: () => {
                    Swal.fire(
                        'Error',
                        'No se pudieron cargar los registros',
                        'error'
                    );
                }
            });
    }
}
