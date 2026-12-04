import {
    Component, OnInit, ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MenuComponent } from '../../menu/menu.component';
import { PortalService } from '../../services/portal-service';
import { PortalDatos } from '../../models/portal';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-mis-datos',
    standalone: true,
    imports: [
        CommonModule,
        MatIconModule,
        MenuComponent
    ],
    templateUrl: './mis-datos.html',
    styleUrl: './mis-datos.css'
})
export class MisDatos implements OnInit {

    datos?: PortalDatos;

    constructor(
        private service: PortalService,
        private cdr: ChangeDetectorRef
    ) {}

    ngOnInit(): void {
        this.service.misDatos().subscribe({
            next: data => {
                this.datos = data;
                this.cdr.detectChanges();
            },
            error: () => {
                Swal.fire(
                    'Error',
                    'No se pudo cargar el perfil',
                    'error'
                );
            }
        });
    }
}