import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { MenuComponent } from '../../menu/menu.component';
import { ContratoService } from '../../services/contrato-service';
import { InmuebleService } from '../../services/inmueble-service';
import { InquilinoService } from '../../services/inquilino-service';

import { Inmueble } from '../../models/inmueble';
import { Inquilino } from '../../models/inquilino';
import { ContratoRegistro } from '../../models/contrato';

import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-registro-contrato',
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
  templateUrl: './registro-contrato.html',
  styleUrl: './registro-contrato.css'
})
export class RegistroContrato implements OnInit {

  cargando = signal(false);

  lstInmuebles = signal<Inmueble[]>([]);
  lstInquilinos = signal<Inquilino[]>([]);

  form;

  constructor(
    private fb: FormBuilder,
    private contratoService: ContratoService,
    private inmuebleService: InmuebleService,
    private inquilinoService: InquilinoService
  ) {
    this.form = this.fb.group({
      idInmueble: this.fb.control<number | null>(
        null, Validators.required
      ),
      idInquilino: this.fb.control<number | null>(
        null, Validators.required
      ),
      fechaInicio: ['', Validators.required],
      fechafinal: ['', Validators.required],
      monto: this.fb.control<number | null>(
        null, [Validators.required, Validators.min(0.01)]
      )
    });
  }

  ngOnInit(): void {
    this.cargarInmuebles();

    this.inquilinoService.consultaDinamica('', '', 'ACTIVO')
      .subscribe({
        next: data => this.lstInquilinos.set(data),
        error: () => Swal.fire('Error', 'No se cargaron los inquilinos', 'error')
      });
  }

  cargarInmuebles(): void {
    this.inmuebleService.listaDisponibles()
      .subscribe({
        next: data => this.lstInmuebles.set(data),
        error: () => Swal.fire('Error', 'No se cargaron los inmuebles', 'error')
      });
  }

  seleccionarInmueble(): void {

    const id = this.form.controls.idInmueble.value;

    const inmueble = this.lstInmuebles()
      .find(x => x.idInmueble === id);

    this.form.patchValue({
      monto: inmueble?.precio ?? null
    });
  }

  get cantidadCuotas(): number {

    const inicio = this.form.controls.fechaInicio.value;
    const fin = this.form.controls.fechafinal.value;

    if (!inicio || !fin) return 0;

    const [ai, mi, di] = inicio.split('-').map(Number);
    const [af, mf, df] = fin.split('-').map(Number);

    const meses = (af - ai) * 12 + mf - mi;

    if (meses < 1 || meses > 120) return 0;

    const ultimoDia = new Date(af, mf, 0).getDate();

    return df === Math.min(di, ultimoDia) ? meses : 0;
  }

  get totalContrato(): number {
    return this.cantidadCuotas *
      (this.form.controls.monto.value ?? 0);
  }

  registrar(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.cargando()) return;

    if (this.cantidadCuotas === 0) {
      Swal.fire(
        'Fechas incorrectas',
        'El contrato debe durar entre 1 y 120 meses completos',
        'warning'
      );
      return;
    }

    const f = this.form.getRawValue();

    const obj: ContratoRegistro = {
      idInmueble: f.idInmueble!,
      idInquilino: f.idInquilino!,
      fechaInicio: f.fechaInicio!,
      fechafinal: f.fechafinal!,
      monto: f.monto!
    };

    this.cargando.set(true);

    this.contratoService.registrarContrato(obj)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: response => {

          Swal.fire({
            icon: 'success',
            title: 'Contrato registrado',
            text: response.mensaje,
            confirmButtonColor: '#0D3D4C'
          });

          this.limpiar();
          this.cargarInmuebles();
        },
        error: err => Swal.fire(
          'Error',
          err.error?.message || 'No se pudo registrar el contrato',
          'error'
        )
      });
  }

  limpiar(): void {
    this.form.reset();
  }
}