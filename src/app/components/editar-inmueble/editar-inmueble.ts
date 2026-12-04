import {
    Component,
    OnInit,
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
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import {
    Inmueble,
    InmuebleRegistro
} from '../../models/inmueble';

import { Propietario } from '../../models/propietario';
import { TipoInmueble } from '../../models/tipo-inmueble';
import { Ubigeo } from '../../models/ubigeo';

import { InmuebleService } from '../../services/inmueble-service';
import { PropietarioService } from '../../services/propietario-service';
import { TipoInmuebleService } from '../../services/tipo-inmueble-service';
import { UbigeoService } from '../../services/ubigeo-service';

import {
    finalize,
    firstValueFrom,
    forkJoin
} from 'rxjs';

import Swal from 'sweetalert2';

@Component({
    selector: 'app-editar-inmueble',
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
    templateUrl: './editar-inmueble.html',
    styleUrl: './editar-inmueble.css'
})
export class EditarInmueble implements OnInit {

    cargando = signal(false);
    guardando = signal(false);
    cargaCorrecta = signal(false);

    lstPropietarios = signal<Propietario[]>([]);
    lstTipos = signal<TipoInmueble[]>([]);

    lstDepartamentos = signal<string[]>([]);
    lstProvincias = signal<string[]>([]);
    lstDistritos = signal<Ubigeo[]>([]);

    form;

    constructor(
        private fb: FormBuilder,
        private inmuebleService: InmuebleService,
        private propietarioService: PropietarioService,
        private tipoInmuebleService: TipoInmuebleService,
        private ubigeoService: UbigeoService,
        private dialogRef: MatDialogRef<EditarInmueble>,

        @Inject(MAT_DIALOG_DATA)
        public data: Inmueble
    ) {

        this.form = this.fb.group({

            idPropietario: this.fb.control<number | null>(
                data.propietario.idPropietario ?? null,
                Validators.required
            ),

            idTipoInmueble: this.fb.control<number | null>(
                data.idTipoInmueble.idTipoInmueble ?? null,
                Validators.required
            ),

            departamento: [
                data.ubigeo.departamento,
                Validators.required
            ],

            provincia: [
                data.ubigeo.provincia,
                Validators.required
            ],

            idUbigeo: this.fb.control<number | null>(
                data.ubigeo.idUbigeo ?? null,
                Validators.required
            ),

            direccion: [
                data.direccion,
                [
                    Validators.required,
                    Validators.maxLength(250),
                    Validators.pattern(/\S/)
                ]
            ],

            descripcion: [
                data.descripcion ?? '',
                Validators.maxLength(500)
            ],

            area: this.fb.control<number | null>(
                data.area,
                Validators.min(0.01)
            ),

            habitaciones: this.fb.control<number | null>(
                data.habitaciones,
                [
                    Validators.required,
                    Validators.min(0),
                    Validators.pattern(/^\d+$/)
                ]
            ),

            precio: this.fb.control<number | null>(
                data.precio,
                [
                    Validators.required,
                    Validators.min(0.01)
                ]
            )

        });

    }

    async ngOnInit(): Promise<void> {

        this.cargando.set(true);

        this.form.disable();

        try {

            const dep = this.data.ubigeo.departamento;
            const pro = this.data.ubigeo.provincia;

            const listas = await firstValueFrom(
                forkJoin({

                    propietarios: this.propietarioService
                        .consultaDinamica('', '', 'ACTIVO'),

                    tipos: this.tipoInmuebleService
                        .listaActivos(),

                    departamentos: this.ubigeoService
                        .listaDepartamento(),

                    provincias: this.ubigeoService
                        .listaProvincia(dep),

                    distritos: this.ubigeoService
                        .listaDistrito(dep, pro)

                })
            );

            // Conservar propietario actual si está inactivo

            if (!listas.propietarios.some(p =>
                p.idPropietario ===
                this.data.propietario.idPropietario
            )) {

                listas.propietarios.push(
                    this.data.propietario
                );

            }

            // Conservar tipo actual si está inactivo

            if (!listas.tipos.some(t =>
                t.idTipoInmueble ===
                this.data.idTipoInmueble.idTipoInmueble
            )) {

                listas.tipos.push(
                    this.data.idTipoInmueble
                );

            }

            this.lstPropietarios.set(listas.propietarios);
            this.lstTipos.set(listas.tipos);

            this.lstDepartamentos.set(listas.departamentos);
            this.lstProvincias.set(listas.provincias);
            this.lstDistritos.set(listas.distritos);

            this.cargaCorrecta.set(true);

        } catch {

            this.mostrarError(
                'No se pudieron cargar los datos del inmueble'
            );

        } finally {

            this.cargando.set(false);

            if (this.cargaCorrecta()) {

                this.form.enable();

                if (this.data.estado === 'ALQUILADO') {

                    this.form.controls.idPropietario.disable();

                }

            }

        }

    }

    async cargarProvincias(): Promise<void> {

        const dep = this.form.controls.departamento.value;

        this.form.patchValue({
            provincia: '',
            idUbigeo: null
        });

        this.lstProvincias.set([]);
        this.lstDistritos.set([]);

        if (!dep) return;

        this.cargando.set(true);

        this.form.controls.departamento.disable();
        this.form.controls.provincia.disable();
        this.form.controls.idUbigeo.disable();

        try {

            const data = await firstValueFrom(
                this.ubigeoService.listaProvincia(dep)
            );

            this.lstProvincias.set(data);

        } catch {

            this.mostrarError(
                'No se pudieron cargar las provincias'
            );

        } finally {

            this.form.controls.departamento.enable();
            this.form.controls.provincia.enable();
            this.form.controls.idUbigeo.enable();

            this.cargando.set(false);

        }

    }

    async cargarDistritos(): Promise<void> {

        const dep = this.form.controls.departamento.value;
        const pro = this.form.controls.provincia.value;

        this.form.patchValue({
            idUbigeo: null
        });

        this.lstDistritos.set([]);

        if (!dep || !pro) return;

        this.cargando.set(true);

        this.form.controls.departamento.disable();
        this.form.controls.provincia.disable();
        this.form.controls.idUbigeo.disable();

        try {

            const data = await firstValueFrom(
                this.ubigeoService.listaDistrito(dep, pro)
            );

            this.lstDistritos.set(data);

        } catch {

            this.mostrarError(
                'No se pudieron cargar los distritos'
            );

        } finally {

            this.form.controls.departamento.enable();
            this.form.controls.provincia.enable();
            this.form.controls.idUbigeo.enable();

            this.cargando.set(false);

        }

    }

    guardar(): void {

        if (this.guardando()
            || this.cargando()
            || !this.cargaCorrecta()) {

            return;

        }

        if (this.form.invalid) {

            this.form.markAllAsTouched();
            return;

        }

        if (this.data.idInmueble == null) return;

        const f = this.form.getRawValue();

        const obj: InmuebleRegistro = {

            idPropietario: f.idPropietario!,
            idTipoInmueble: f.idTipoInmueble!,
            idUbigeo: f.idUbigeo!,

            direccion: f.direccion!.trim(),
            descripcion: f.descripcion?.trim() || null,

            area: f.area,
            habitaciones: f.habitaciones!,
            precio: f.precio!

        };

        this.guardando.set(true);

        this.form.disable();

        this.inmuebleService.actualizarInmueble(
            this.data.idInmueble,
            obj
        )
        .pipe(finalize(() => {

            this.guardando.set(false);

            this.form.enable();

            if (this.data.estado === 'ALQUILADO') {

                this.form.controls.idPropietario.disable();

            }

        }))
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

                this.mostrarError(

                    err.error?.mensaje
                    || err.error?.detail
                    || err.error?.message
                    || (err.status === 409
                        ? 'El cambio no está permitido por las relaciones del inmueble'
                        : 'No se pudo actualizar el inmueble')

                );

            }

        });

    }

    cancelar(): void {

        if (!this.guardando() && !this.cargando()) {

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