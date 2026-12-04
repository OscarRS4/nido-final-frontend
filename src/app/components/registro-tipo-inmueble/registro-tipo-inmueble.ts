import { Component, signal } from '@angular/core';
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
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { MenuComponent } from '../../menu/menu.component';
import { TipoInmueble } from '../../models/tipo-inmueble';
import { TipoInmuebleService } from '../../services/tipo-inmueble-service';

import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-registro-tipo-inmueble',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatToolbarModule,
    MatProgressBarModule,
    MenuComponent
  ],
  templateUrl: './registro-tipo-inmueble.html',
  styleUrl: './registro-tipo-inmueble.css'
})
export class RegistroTipoInmueble {

  cargando = signal(false);

  form;

  constructor(
    private fb: FormBuilder,
    private tipoInmuebleService: TipoInmuebleService
  ) {
    this.form = this.fb.nonNullable.group({

      nombre: ['', [
        Validators.required,
        Validators.maxLength(100),
        Validators.pattern(/\S/)
      ]],

      descripcion: ['', Validators.maxLength(250)],

      estado: ['ACTIVO', Validators.required]

    });
  }

  registrar(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.cargando()) {
      return;
    }

    const obj: TipoInmueble = this.form.getRawValue();

    obj.nombre = obj.nombre.trim();
    obj.descripcion = obj.descripcion.trim();

    this.cargando.set(true);

    this.tipoInmuebleService.registrarTipoInmueble(obj)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({

        next: (response) => {

          Swal.fire({
            icon: 'success',
            title: 'Registro exitoso',
            text: response.mensaje,
            confirmButtonColor: '#0D3D4C'
          });

          this.limpiar();

        },

        error: (err) => {

          Swal.fire({
            icon: 'error',
            title: 'Error de registro',
            text: err.status === 409
              ? 'El tipo de inmueble ya existe'
              : err.error?.message || 'No se pudo registrar',
            confirmButtonColor: '#0D3D4C'
          });

        }

      });

  }

  limpiar(): void {

    this.form.reset({
      nombre: '',
      descripcion: '',
      estado: 'ACTIVO'
    });

  }

}