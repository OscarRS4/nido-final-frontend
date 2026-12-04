import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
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

import { MenuComponent } from '../../menu/menu.component';

import { InmuebleRegistro } from '../../models/inmueble';
import { Propietario } from '../../models/propietario';
import { TipoInmueble } from '../../models/tipo-inmueble';
import { Ubigeo } from '../../models/ubigeo';

import { InmuebleService } from '../../services/inmueble-service';
import { PropietarioService } from '../../services/propietario-service';
import { TipoInmuebleService } from '../../services/tipo-inmueble-service';
import { UbigeoService } from '../../services/ubigeo-service';

import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-registro-inmueble',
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
  templateUrl: './registro-inmueble.html',
  styleUrl: './registro-inmueble.css'
})
export class RegistroInmueble implements OnInit {

  cargando = signal(false);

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
    private ubigeoService: UbigeoService
  ) {

    this.form = this.fb.group({

      idPropietario: this.fb.control<number | null>(
        null, Validators.required
      ),

      idTipoInmueble: this.fb.control<number | null>(
        null, Validators.required
      ),

      departamento: ['', Validators.required],
      provincia: ['', Validators.required],

      idUbigeo: this.fb.control<number | null>(
        null, Validators.required
      ),

      direccion: ['', [
        Validators.required,
        Validators.maxLength(250),
        Validators.pattern(/\S/)
      ]],

      descripcion: ['', Validators.maxLength(500)],

      area: this.fb.control<number | null>(
        null, Validators.min(0.01)
      ),

      habitaciones: this.fb.control<number | null>(
        0, [
          Validators.required,
          Validators.min(0),
          Validators.pattern(/^\d+$/)
        ]
      ),

      precio: this.fb.control<number | null>(
        null, [
          Validators.required,
          Validators.min(0.01)
        ]
      )

    });

  }

  ngOnInit(): void {

    this.propietarioService
      .consultaDinamica('', '', 'ACTIVO')
      .subscribe({
        next: data => this.lstPropietarios.set(data),
        error: () => this.errorCarga('propietarios')
      });

    this.tipoInmuebleService.listaActivos()
      .subscribe({
        next: data => this.lstTipos.set(data),
        error: () => this.errorCarga('tipos de inmueble')
      });

    this.ubigeoService.listaDepartamento()
      .subscribe({
        next: data => this.lstDepartamentos.set(data),
        error: () => this.errorCarga('departamentos')
      });

  }

  errorCarga(nombre: string): void {

    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'No se pudo cargar ' + nombre,
      confirmButtonColor: '#0D3D4C'
    });

  }

  cargarProvincias(): void {

    const dep = this.form.controls.departamento.value;

    this.form.patchValue({
      provincia: '',
      idUbigeo: null
    });

    this.lstProvincias.set([]);
    this.lstDistritos.set([]);

    if (!dep) return;

    this.ubigeoService.listaProvincia(dep)
      .subscribe({
        next: data => {
          if (this.form.controls.departamento.value === dep) {
            this.lstProvincias.set(data);
          }
        },
        error: () => this.errorCarga('provincias')
      });

  }

  cargarDistritos(): void {

    const dep = this.form.controls.departamento.value;
    const pro = this.form.controls.provincia.value;

    this.form.patchValue({
      idUbigeo: null
    });

    this.lstDistritos.set([]);

    if (!dep || !pro) return;

    this.ubigeoService.listaDistrito(dep, pro)
      .subscribe({
        next: data => {
          if (
            this.form.controls.departamento.value === dep &&
            this.form.controls.provincia.value === pro
          ) {
            this.lstDistritos.set(data);
          }
        },
        error: () => this.errorCarga('distritos')
      });

  }

  registrar(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.cargando()) return;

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

    this.cargando.set(true);

    this.inmuebleService.registrarInmueble(obj)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({

        next: response => {

          Swal.fire({
            icon: 'success',
            title: 'Registro exitoso',
            text: response.mensaje,
            confirmButtonColor: '#0D3D4C'
          });

          this.limpiar();

        },

        error: err => {

          Swal.fire({
            icon: 'error',
            title: 'Error de registro',
            text: err.error?.message ||
                  'No se pudo registrar el inmueble',
            confirmButtonColor: '#0D3D4C'
          });

        }

      });

  }

  limpiar(): void {

    this.form.reset({

      idPropietario: null,
      idTipoInmueble: null,
      departamento: '',
      provincia: '',
      idUbigeo: null,
      direccion: '',
      descripcion: '',
      area: null,
      habitaciones: 0,
      precio: null

    });

    this.lstProvincias.set([]);
    this.lstDistritos.set([]);

  }

}