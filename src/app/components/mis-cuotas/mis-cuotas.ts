import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { finalize } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import Swal from 'sweetalert2';

import { MenuComponent } from '../../menu/menu.component';
import { TablaPortal } from '../tabla-portal/tabla-portal';
import { PortalService } from '../../services/portal-service';
import { PortalCuota } from '../../models/portal';

@Component({
    selector: 'app-mis-cuotas',
    standalone: true,
    imports: [
        MenuComponent,
        TablaPortal,
        MatIconModule
    ],
    templateUrl: './mis-cuotas.html',
    styleUrl: './mis-cuotas.css'
})
export class MisCuotas implements OnInit {

    datos: PortalCuota[] = [];
    cargando = false;

    columnas = [
        {campo:'idCuota',titulo:'ID'},
{campo:'idContrato',titulo:'Contrato'},
{campo:'inmueble',titulo:'Inmueble'},
{campo:'periodo',titulo:'Periodo'},
{campo:'fechaVencimiento',titulo:'Vencimiento',tipo:'fecha'},
{campo:'monto',titulo:'Monto',tipo:'moneda'},
{campo:'montoPagado',titulo:'Pagado',tipo:'moneda'},
{campo:'saldo',titulo:'Saldo',tipo:'moneda'},
{campo:'estado',titulo:'Estado',tipo:'estado'}
    ];

    constructor(
        private portalService: PortalService,
        private cdr: ChangeDetectorRef
    ) {}

    ngOnInit(): void {

        this.cargando = true;

        this.portalService.misCuotas()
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
