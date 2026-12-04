import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { finalize } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import Swal from 'sweetalert2';

import { MenuComponent } from '../../menu/menu.component';
import { TablaPortal } from '../tabla-portal/tabla-portal';
import { PortalService } from '../../services/portal-service';
import { PortalPago } from '../../models/portal';

@Component({
    selector: 'app-mis-pagos',
    standalone: true,
    imports: [
        MenuComponent,
        TablaPortal,
        MatIconModule
    ],
    templateUrl: './mis-pagos.html',
    styleUrl: './mis-pagos.css'
})
export class MisPagos implements OnInit {

    datos: PortalPago[] = [];
    cargando = false;

    columnas = [
        {campo:'idPago',titulo:'ID'},
{campo:'idContrato',titulo:'Contrato'},
{campo:'inmueble',titulo:'Inmueble'},
{campo:'periodo',titulo:'Periodo'},
{campo:'fechaPago',titulo:'Fecha de pago',tipo:'fecha'},
{campo:'monto',titulo:'Monto',tipo:'moneda'},
{campo:'metodoPago',titulo:'Método'},
{campo:'estado',titulo:'Estado',tipo:'estado'}
    ];

    constructor(
        private portalService: PortalService,
        private cdr: ChangeDetectorRef
    ) {}

    ngOnInit(): void {

        this.cargando = true;

        this.portalService.misPagos()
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
