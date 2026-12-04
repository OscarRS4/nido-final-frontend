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
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { finalize, firstValueFrom } from 'rxjs';
import Swal from 'sweetalert2';

import { Propietario } from '../../models/propietario';
import { Inquilino } from '../../models/inquilino';
import { Ubigeo } from '../../models/ubigeo';
import { PersonaActualiza } from '../../models/persona-actualiza';

import { PropietarioService } from '../../services/propietario-service';
import { InquilinoService } from '../../services/inquilino-service';
import { UbigeoService } from '../../services/ubigeo-service';

@Component({
    selector: 'app-editar-persona',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        MatIconModule,
        MatProgressBarModule
    ],
    templateUrl: './editar-persona.html',
    styleUrl: './editar-persona.css'
})
export class EditarPersona implements OnInit {

    formsEditar: FormGroup;

    lstDepartamentos: string[] = [];
    lstProvincias: string[] = [];
    lstDistritos: Ubigeo[] = [];

    cargando = false;
    guardando = false;
    ocultarPassword = true;

    constructor(
        private formBuilder: FormBuilder,
        private propietarioService: PropietarioService,
        private inquilinoService: InquilinoService,
        private ubigeoService: UbigeoService,
        private cdr: ChangeDetectorRef,
        private dialogRef: MatDialogRef<EditarPersona>,

        @Inject(MAT_DIALOG_DATA)
        public data: {
            tipo: 'propietario' | 'inquilino';
            id: number;
            persona: Propietario | Inquilino;
        }
    ) {

        this.formsEditar = this.formBuilder.group({

            nombres: ['', Validators.required],

            apellidos: ['', Validators.required],

            dni: ['', [
                Validators.required,
                Validators.pattern('[0-9]{8}')
            ]],

            telefono: [''],

            correo: ['', [
                Validators.required,
                Validators.email
            ]],

            direccion: ['', Validators.required],

            departamento: ['', Validators.required],

            provincia: ['', Validators.required],

            idUbigeo: [null, Validators.required],

            password: ['', Validators.minLength(8)]

        });
    }

    async ngOnInit(): Promise<void> {

        const persona = this.data.persona;

        this.formsEditar.patchValue({

            nombres: persona.nombres,
            apellidos: persona.apellidos,
            dni: persona.dni,
            telefono: persona.telefono ?? '',
            correo: persona.correo,
            direccion: persona.direccion

        });

        this.cargando = true;

        try {

            this.lstDepartamentos = await firstValueFrom(
                this.ubigeoService.listaDepartamento()
            );

            if (persona.ubigeo) {

                const dep = persona.ubigeo.departamento;
                const pro = persona.ubigeo.provincia;

                this.formsEditar.patchValue({
                    departamento: dep
                });

                this.lstProvincias = await firstValueFrom(
                    this.ubigeoService.listaProvincia(dep)
                );

                this.formsEditar.patchValue({
                    provincia: pro
                });

                this.lstDistritos = await firstValueFrom(
                    this.ubigeoService.listaDistrito(dep, pro)
                );

                this.formsEditar.patchValue({
                    idUbigeo: persona.ubigeo.idUbigeo
                });

            }

        } catch {

            this.mostrarError(
                'No se pudieron cargar los datos de ubicación'
            );

        } finally {

            this.cargando = false;
            this.cdr.detectChanges();

        }
    }

    async cambiarDepartamento(): Promise<void> {

        const dep =
            this.formsEditar.get('departamento')?.value;

        this.lstProvincias = [];
        this.lstDistritos = [];

        this.formsEditar.patchValue({
            provincia: '',
            idUbigeo: null
        });

        if (!dep) {
            return;
        }

        this.cargando = true;

        try {

            this.lstProvincias = await firstValueFrom(
                this.ubigeoService.listaProvincia(dep)
            );

        } catch {

            this.mostrarError(
                'No se pudieron cargar las provincias'
            );

        } finally {

            this.cargando = false;
            this.cdr.detectChanges();

        }
    }

    async cambiarProvincia(): Promise<void> {

        const dep =
            this.formsEditar.get('departamento')?.value;

        const pro =
            this.formsEditar.get('provincia')?.value;

        this.lstDistritos = [];

        this.formsEditar.patchValue({
            idUbigeo: null
        });

        if (!dep || !pro) {
            return;
        }

        this.cargando = true;

        try {

            this.lstDistritos = await firstValueFrom(
                this.ubigeoService.listaDistrito(dep, pro)
            );

        } catch {

            this.mostrarError(
                'No se pudieron cargar los distritos'
            );

        } finally {

            this.cargando = false;
            this.cdr.detectChanges();

        }
    }

    guardar(): void {

        if (this.guardando || this.cargando) {
            return;
        }

        if (this.formsEditar.invalid) {

            this.formsEditar.markAllAsTouched();
            return;

        }

        const valores = this.formsEditar.getRawValue();

        const obj: PersonaActualiza = {

            nombres: valores.nombres.trim(),
            apellidos: valores.apellidos.trim(),
            dni: valores.dni,
            telefono: valores.telefono.trim(),
            correo: valores.correo.trim(),
            direccion: valores.direccion.trim(),
            idUbigeo: Number(valores.idUbigeo),
            password: valores.password || undefined

        };

        this.guardando = true;

        const peticion =
            this.data.tipo === 'propietario'

            ? this.propietarioService.actualizarPropietario(
                this.data.id, obj
            )

            : this.inquilinoService.actualizarInquilino(
                this.data.id, obj
            );

        peticion
            .pipe(finalize(() => {
                this.guardando = false;
            }))
            .subscribe({

                next: (respuesta) => {

                    this.dialogRef.close(true);

                    Swal.fire({
                        icon: 'success',
                        title: 'Actualización exitosa',
                        text: respuesta.mensaje
                            || 'Datos actualizados correctamente',
                        confirmButtonColor: '#0D3D4C'
                    });

                },

                error: (err) => {

                    this.mostrarError(
                        err.error?.mensaje
                        || err.error?.message
                        || 'No se pudieron actualizar los datos'
                    );

                    this.cdr.markForCheck();

                }

            });
    }

    cancelar(): void {

        if (!this.guardando) {
            this.dialogRef.close(false);
        }

    }

    private mostrarError(mensaje: string): void {

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: mensaje,
            confirmButtonColor: '#0D3D4C'
        });

    }

}