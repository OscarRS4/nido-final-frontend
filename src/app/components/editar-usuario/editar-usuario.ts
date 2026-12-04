import {
    Component,
    OnInit,
    Inject,
    ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
    FormBuilder,
    FormGroup,
    Validators,
    ReactiveFormsModule
} from '@angular/forms';

import {
    MAT_DIALOG_DATA,
    MatDialogRef,
    MatDialogModule
} from '@angular/material/dialog';

import { MatFormFieldModule }
    from '@angular/material/form-field';

import { MatInputModule }
    from '@angular/material/input';

import { MatButtonModule }
    from '@angular/material/button';

import { MatIconModule }
    from '@angular/material/icon';

import { MatProgressBarModule }
    from '@angular/material/progress-bar';

import { UsuarioService }
    from '../../services/usuario-service';

import { finalize } from 'rxjs';

import Swal from 'sweetalert2';

@Component({
    selector: 'app-editar-usuario',
    standalone: true,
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
    templateUrl: './editar-usuario.html',
    styleUrl: './editar-usuario.css'
})
export class EditarUsuario implements OnInit {

    formsEdita: FormGroup;

    cargando = false;
    datosCargados = false;
    ocultarPassword = true;

    login = '';

    constructor(
        private formBuilder: FormBuilder,
        private usuarioService: UsuarioService,
        private cdr: ChangeDetectorRef,
        private dialogRef: MatDialogRef<EditarUsuario>,
        @Inject(MAT_DIALOG_DATA)
        public data: { idUsuario: number }
    ) {

        this.formsEdita = this.formBuilder.group({

            nombre: ['', Validators.required],

            apellido: ['', Validators.required],

            dni: [
                '',
                [
                    Validators.required,
                    Validators.pattern('^[0-9]{8}$')
                ]
            ],

            correo: [
                '',
                [
                    Validators.required,
                    Validators.email
                ]
            ],

            password: ['', Validators.minLength(8)]
        });
    }

    ngOnInit(): void {

        this.cargarUsuario();
    }

    cargarUsuario(): void {

        this.cargando = true;

        this.usuarioService.obtenerUsuario(
            this.data.idUsuario
        )
        .pipe(finalize(() => {

            this.cargando = false;
            this.cdr.detectChanges();

        }))
        .subscribe({

            next: usuario => {

                this.login = usuario.login;

                this.formsEdita.patchValue({
                    nombre: usuario.nombre,
                    apellido: usuario.apellido,
                    dni: usuario.dni,
                    correo: usuario.correo,
                    password: ''
                });

                this.datosCargados = true;
            },

            error: () => {

                Swal.fire(
                    'Error',
                    'No se pudieron cargar los datos',
                    'error'
                );

                this.dialogRef.close(false);
            }
        });
    }

    actualizar(): void {

        if (this.cargando || !this.datosCargados) {
            return;
        }

        if (this.formsEdita.invalid) {

            this.formsEdita.markAllAsTouched();

            return;
        }

        this.cargando = true;

        this.usuarioService.actualizarUsuario(
            this.data.idUsuario,
            this.formsEdita.getRawValue()
        )
        .pipe(finalize(() => {

            this.cargando = false;

            if (!this.dialogRef.getState()
                || this.dialogRef.getState() === 0) {
                this.cdr.detectChanges();
            }

        }))
        .subscribe({

            next: respuesta => {

                Swal.fire({
                    icon: 'success',
                    title: 'Usuario actualizado',
                    text: respuesta.mensaje,
                    confirmButtonColor: '#0D3D4C'
                });

                this.dialogRef.close(true);
            },

            error: err => {

                Swal.fire(
                    'Error',
                    err.error?.mensaje ||
                    err.error?.detail ||
                    err.error?.message ||
                    'No se pudo actualizar el usuario',
                    'error'
                );
            }
        });
    }

    cancelar(): void {

        this.dialogRef.close(false);
    }
}