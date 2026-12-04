import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    FormBuilder,
    FormGroup,
    ReactiveFormsModule,
    Validators
} from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

import { MenuComponent } from '../../menu/menu.component';
import { PropietarioService } from '../../services/propietario-service';
import { UbigeoService } from '../../services/ubigeo-service';
import { Ubigeo } from '../../models/ubigeo';
import { PropietarioRegistro } from '../../models/propietario';

@Component({
    selector: 'app-registro-propietario',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        MatIconModule,
        MatCardModule,
        MatProgressBarModule,
        MenuComponent
    ],
    templateUrl: './registro-propietario.html',
    styleUrl: './registro-propietario.css'
})
export class RegistroPropietario implements OnInit {

    formsRegistra: FormGroup;

    lstDepartamentos: string[] = [];
    lstProvincias: string[] = [];
    lstDistritos: Ubigeo[] = [];

    ocultarPassword = true;
    cargando = false;
    cargandoUbigeo = false;

    constructor(
        private formBuilder: FormBuilder,
        private propietarioService: PropietarioService,
        private ubigeoService: UbigeoService,
        private cdr: ChangeDetectorRef
    ) {

        this.formsRegistra = this.formBuilder.group({

            nombres: ['', Validators.required],

            apellidos: ['', Validators.required],

            dni: ['', [
                Validators.required,
                Validators.pattern('^[0-9]{8}$')
            ]],

            telefono: ['', [
                Validators.pattern('^[0-9]{9}$')
            ]],

            correo: ['', [
                Validators.required,
                Validators.email
            ]],

            direccion: ['', Validators.required],

            departamento: ['', Validators.required],

            provincia: [
                { value: '', disabled: true },
                Validators.required
            ],

            idUbigeo: [
                { value: null, disabled: true },
                Validators.required
            ],

            estado: ['ACTIVO', Validators.required],

            login: ['', Validators.required],

            password: ['', [
                Validators.required,
                Validators.minLength(8),
                Validators.maxLength(72)
            ]]

        });

    }

    ngOnInit(): void {

        this.cargarDepartamentos();

    }

    cargarDepartamentos(): void {

        this.cargandoUbigeo = true;

        this.ubigeoService.listaDepartamento()
            .pipe(finalize(() => {
                this.cargandoUbigeo = false;
                this.cdr.detectChanges();
            }))
            .subscribe({

                next: (data) => {
                    this.lstDepartamentos = data;
                },

                error: () => {
                    Swal.fire(
                        'Error',
                        'No se pudieron cargar los departamentos',
                        'error'
                    );
                }

            });

    }

    cargarProvincias(): void {

        const departamento =
            this.formsRegistra.get('departamento')?.value;

        this.lstProvincias = [];
        this.lstDistritos = [];

        this.formsRegistra.get('provincia')?.reset('');
        this.formsRegistra.get('idUbigeo')?.reset(null);

        this.formsRegistra.get('provincia')?.disable();
        this.formsRegistra.get('idUbigeo')?.disable();

        if (!departamento) {
            return;
        }

        this.cargandoUbigeo = true;

        this.ubigeoService.listaProvincia(departamento)
            .pipe(finalize(() => {
                this.cargandoUbigeo = false;
                this.cdr.detectChanges();
            }))
            .subscribe({

                next: (data) => {

                    this.lstProvincias = data;

                    this.formsRegistra.get('provincia')?.enable();

                },

                error: () => {

                    Swal.fire(
                        'Error',
                        'No se pudieron cargar las provincias',
                        'error'
                    );

                }

            });

    }

    cargarDistritos(): void {

        const departamento =
            this.formsRegistra.get('departamento')?.value;

        const provincia =
            this.formsRegistra.get('provincia')?.value;

        this.lstDistritos = [];

        this.formsRegistra.get('idUbigeo')?.reset(null);
        this.formsRegistra.get('idUbigeo')?.disable();

        if (!departamento || !provincia) {
            return;
        }

        this.cargandoUbigeo = true;

        this.ubigeoService.listaDistrito(
            departamento,
            provincia
        )
        .pipe(finalize(() => {
            this.cargandoUbigeo = false;
            this.cdr.detectChanges();
        }))
        .subscribe({

            next: (data) => {

                this.lstDistritos = data;

                this.formsRegistra.get('idUbigeo')?.enable();

            },

            error: () => {

                Swal.fire(
                    'Error',
                    'No se pudieron cargar los distritos',
                    'error'
                );

            }

        });

    }

    registra(): void {

        if (this.cargando || this.cargandoUbigeo) {
            return;
        }

        const datos = this.formsRegistra.getRawValue();

        if (this.formsRegistra.invalid || !datos.idUbigeo) {

            this.formsRegistra.markAllAsTouched();

            Swal.fire(
                'Datos incompletos',
                'Complete correctamente los campos obligatorios',
                'warning'
            );

            return;
        }

        if (new TextEncoder().encode(datos.password).length > 72) {

            Swal.fire(
                'Contraseña inválida',
                'La contraseña no debe superar los 72 bytes',
                'warning'
            );

            return;
        }

        const obj: PropietarioRegistro = {

            nombres: datos.nombres.trim(),
            apellidos: datos.apellidos.trim(),
            dni: datos.dni,
            telefono: datos.telefono,
            correo: datos.correo.trim(),
            direccion: datos.direccion.trim(),
            idUbigeo: datos.idUbigeo,
            estado: datos.estado,
            login: datos.login.trim(),
            password: datos.password

        };

        this.cargando = true;

        this.propietarioService.registrarPropietario(obj)
            .pipe(finalize(() => {
                this.cargando = false;
                this.cdr.detectChanges();
            }))
            .subscribe({

                next: (data) => {

                    Swal.fire({
                        icon: 'success',
                        title: 'Registro exitoso',
                        text: data.mensaje,
                        confirmButtonColor: '#0D3D4C'
                    });

                    this.limpiar();

                },

                error: (err) => {

                    let mensaje =
                        err.error?.message ||
                        err.error?.mensaje ||
                        'No se pudo registrar el propietario';

                    if (err.status === 403) {
                        mensaje = 'No tiene permisos para registrar';
                    }

                    if (err.status === 409 && !err.error?.message
                        && !err.error?.mensaje) {
                        mensaje = 'El DNI, login o correo ya existe';
                    }

                    Swal.fire({
                        icon: 'error',
                        title: err.status === 409
                            ? 'Registro duplicado'
                            : 'Error de registro',
                        text: mensaje,
                        confirmButtonColor: '#0D3D4C'
                    });

                }

            });

    }

    limpiar(): void {

        this.formsRegistra.reset({

            nombres: '',
            apellidos: '',
            dni: '',
            telefono: '',
            correo: '',
            direccion: '',
            departamento: '',
            provincia: '',
            idUbigeo: null,
            estado: 'ACTIVO',
            login: '',
            password: ''

        });

        this.formsRegistra.get('provincia')?.disable();
        this.formsRegistra.get('idUbigeo')?.disable();

        this.lstProvincias = [];
        this.lstDistritos = [];

        this.ocultarPassword = true;

    }

}