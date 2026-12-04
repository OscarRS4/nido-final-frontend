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

import { Contrato } from '../../models/contrato';
import { Cuota } from '../../models/cuota';
import { PagoRegistro } from '../../models/pago';

import { ContratoService } from '../../services/contrato-service';
import { CuotaService } from '../../services/cuota-service';
import { PagoService } from '../../services/pago-service';

import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-registro-pago',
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
  templateUrl: './registro-pago.html',
  styleUrl: './registro-pago.css'
})
export class RegistroPago implements OnInit {

  cargando = signal(false);
  cargandoSaldo = signal(false);

  lstContratos = signal<Contrato[]>([]);
  lstCuotas = signal<Cuota[]>([]);

  cuotaSeleccionada = signal<Cuota | null>(null);
  saldo = signal<number | null>(null);

  metodos = [
    'EFECTIVO',
    'TRANSFERENCIA',
    'YAPE',
    'PLIN',
    'DEPOSITO'
  ];

  form;

  constructor(
    private fb: FormBuilder,
    private contratoService: ContratoService,
    private cuotaService: CuotaService,
    private pagoService: PagoService
  ) {
    this.form = this.fb.group({
      idContrato: this.fb.control<number | null>(
        null, Validators.required
      ),
      idCuota: this.fb.control<number | null>(
        null, Validators.required
      ),
      monto: this.fb.control<number | null>(
        null, [Validators.required, Validators.min(0.01)]
      ),
      metodoPago: ['', Validators.required]
    });
  }

  ngOnInit(): void {

    this.contratoService.listaContrato()
      .subscribe({
        next: data => this.lstContratos.set(data),
        error: () => Swal.fire('Error', 'No se cargaron los contratos', 'error')
      });
  }

  cargarCuotas(): void {

  const id = this.form.controls.idContrato.value;

  this.form.patchValue({
    idCuota: null,
    monto: null
  });

  this.lstCuotas.set([]);
  this.cuotaSeleccionada.set(null);
  this.saldo.set(null);
  this.cargandoSaldo.set(false);

  if (!id) return;

  this.cuotaService.consultaDinamica(id, '', '')
    .subscribe({

      next: data => {

        if (this.form.controls.idContrato.value === id) {

          this.lstCuotas.set(
            data.filter(x =>
              x.estado === 'PENDIENTE' ||
              x.estado === 'PARCIAL' ||
              x.estado === 'VENCIDA'
            )
          );

        }
      },

      error: () => Swal.fire(
        'Error',
        'No se cargaron las cuotas',
        'error'
      )

    });
}

  seleccionarCuota(): void {

    const id = this.form.controls.idCuota.value;

    this.saldo.set(null);
    this.form.patchValue({ monto: null });

    const cuota = this.lstCuotas()
      .find(x => x.idCuota === id);

    this.cuotaSeleccionada.set(cuota ?? null);

    if (!id) return;

    this.cargandoSaldo.set(true);

    this.cuotaService.saldoPendiente(id)
      .subscribe({
        next: data => {
          if (this.form.controls.idCuota.value === id) {
            this.saldo.set(data.saldo);
            this.form.patchValue({ monto: data.saldo });
            this.cargandoSaldo.set(false);
          }
        },
        error: () => {
          if (this.form.controls.idCuota.value === id) {
            this.cargandoSaldo.set(false);
            Swal.fire('Error', 'No se pudo consultar el saldo', 'error');
          }
        }
      });
  }

  get totalPagado(): number {
    return Math.max(
      0,
      (this.cuotaSeleccionada()?.monto ?? 0) -
      (this.saldo() ?? 0)
    );
  }

  get nuevoSaldo(): number {
    return Math.max(
      0,
      (this.saldo() ?? 0) -
      (this.form.controls.monto.value ?? 0)
    );
  }

  registrar(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.cargando() || this.cargandoSaldo()) return;

    const f = this.form.getRawValue();
    const saldoActual = this.saldo();

    if (saldoActual === null || f.monto! > saldoActual) {

      Swal.fire(
        'Monto incorrecto',
        'El pago no puede superar el saldo pendiente',
        'warning'
      );

      return;
    }

    const obj: PagoRegistro = {
      idCuota: f.idCuota!,
      monto: f.monto!,
      metodoPago: f.metodoPago!
    };

    this.cargando.set(true);

    this.pagoService.registrarPago(obj)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: response => {

          Swal.fire({
            icon: 'success',
            title: 'Pago registrado',
            text: response.mensaje,
            confirmButtonColor: '#0D3D4C'
          });

          this.cargarCuotas();
          this.form.patchValue({ metodoPago: '' });
        },
        error: err => Swal.fire(
          'Error',
          err.error?.message || 'No se pudo registrar el pago',
          'error'
        )
      });
  }

  limpiar(): void {
    this.form.reset();
    this.lstCuotas.set([]);
    this.cuotaSeleccionada.set(null);
    this.saldo.set(null);
    this.cargandoSaldo.set(false);
  }
}