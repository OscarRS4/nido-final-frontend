import {
    Component,
    Inject,
    signal
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
    FormBuilder,
    ReactiveFormsModule,
    Validators
} from '@angular/forms';

import {
    MAT_DIALOG_DATA,
    MatDialogRef,
    MatDialogModule
} from '@angular/material/dialog';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import {
    TipoInmueble,
    TipoInmuebleActualiza
} from '../../models/tipo-inmueble';

import { TipoInmuebleService } from '../../services/tipo-inmueble-service';

import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-editar-tipo-inmueble',
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatProgressBarModule
    ],
    templateUrl: './editar-tipo-inmueble.html',
    styleUrl: './editar-tipo-inmueble.css'
})
export class EditarTipoInmueble {

    guardando = signal(false);

    form;

    constructor(
        private fb: FormBuilder,
        private tipoInmuebleService: TipoInmuebleService,
        private dialogRef: MatDialogRef<EditarTipoInmueble>,

        @Inject(MAT_DIALOG_DATA)
        public data: TipoInmueble
    ) {

        this.form = this.fb.nonNullable.group({

            nombre: [
                data.nombre,
                [
                    Validators.required,
                    Validators.pattern(/\S/)
                ]
            ],

            descripcion: [
                data.descripcion ?? ''
            ]

        });

    }

    guardar(): void {

        if (this.guardando()) return;

        if (this.form.invalid) {

            this.form.markAllAsTouched();
            return;

        }

        if (this.data.idTipoInmueble == null) return;

        const f = this.form.getRawValue();

        const obj: TipoInmuebleActualiza = {

            nombre: f.nombre.trim(),

            descripcion: f.descripcion.trim() || null

        };

        this.guardando.set(true);

        this.tipoInmuebleService.actualizarTipoInmueble(
            this.data.idTipoInmueble,
            obj
        )
        .pipe(finalize(() => this.guardando.set(false)))
        .subscribe({

            next: respuesta => {

                this.dialogRef.close(true);

                Swal.fire({

                    icon: 'success',
                    title: 'Actualización exitosa',
                    text: respuesta.mensaje,
                    confirmButtonColor: '#0D3D4C'

                });

            },

            error: err => {

                Swal.fire({

                    icon: 'error',
                    title: 'Error de actualización',

                    text: err.status === 409

                        ? 'El nombre del tipo de inmueble ya existe'

                        : err.error?.mensaje
                        || err.error?.message
                        || 'No se pudo actualizar el registro',

                    confirmButtonColor: '#0D3D4C'

                });

            }

        });

    }

    cancelar(): void {

        if (!this.guardando()) {

            this.dialogRef.close(false);

        }

    }

}