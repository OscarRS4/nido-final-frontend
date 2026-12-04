import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { finalize } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import Swal from 'sweetalert2';

import { MenuComponent } from '../../menu/menu.component';
import { TablaPortal } from '../tabla-portal/tabla-portal';
import { PortalService } from '../../services/portal-service';
import { PortalContrato } from '../../models/portal';

@Component({
    selector: 'app-mis-contratos',
    standalone: true,
    imports: [
        MenuComponent,
        TablaPortal,
        MatIconModule
    ],
    templateUrl: './mis-contratos.html',
    styleUrl: './mis-contratos.css'
})
export class MisContratos implements OnInit {

    datos: PortalContrato[] = [];
    cargando = false;

    columnas = [
        {campo:'idContrato',titulo:'ID'},
{campo:'inmueble',titulo:'Inmueble'},
{campo:'propietario',titulo:'Propietario'},
{campo:'inquilino',titulo:'Inquilino'},
{campo:'fechaInicio',titulo:'Inicio',tipo:'fecha'},
{campo:'fechafinal',titulo:'Fin',tipo:'fecha'},
{campo:'monto',titulo:'Monto mensual',tipo:'moneda'},
{campo:'estado',titulo:'Estado',tipo:'estado'}
    ];

    constructor(
        private portalService: PortalService,
        private cdr: ChangeDetectorRef
    ) {}

    ngOnInit(): void {

        this.cargando = true;

        this.portalService.misContratos()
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
