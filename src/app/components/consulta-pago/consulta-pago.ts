import { Component, OnInit, AfterViewInit, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { TokenService } from '../../security/token.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MenuComponent } from '../../menu/menu.component';
import { Pago } from '../../models/pago';
import { PagoService } from '../../services/pago-service';

import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-consulta-pago',
  imports: [
    MatTooltipModule,
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatProgressBarModule,
    MenuComponent
  ],
  templateUrl: './consulta-pago.html',
  styleUrl: './consulta-pago.css'
})
export class ConsultaPago implements OnInit, AfterViewInit {
  anulando = signal(false);

  puedeEditar = false;

  cargando = signal(false);

  dataSource = new MatTableDataSource<Pago>([]);

  displayedColumns = ['idPago','contrato','cuota','fechaPago','monto','metodoPago','estado'];

  form;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private fb: FormBuilder,
    private service: PagoService,
    private tokenService: TokenService
  ) {
    this.form = this.fb.nonNullable.group({
      idContrato: [-1], metodo: [''], estado: ['']
    });
  }

  ngOnInit(): void {
    const roles = this.tokenService.getAuthorities();

this.puedeEditar =
  roles.includes('ADMIN') ||
  roles.includes('JEFE');

if (this.puedeEditar) {
  this.displayedColumns.push('acciones');
}

    this.dataSource.filterPredicate = (obj, filtro) =>
      JSON.stringify(obj).toLowerCase().includes(filtro);

    this.dataSource.sortingDataAccessor = (obj, columna) =>
      this.valor(obj, columna);

    this.buscar();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  valor(obj: any, columna: string): string | number {

    switch (columna) {

      case 'inmueble':
        return obj.inmueble?.direccion ?? '';

      case 'inquilino':
        return (obj.inquilino?.nombres ?? '') + ' ' +
               (obj.inquilino?.apellidos ?? '');

      case 'contrato':
        return obj.contrato?.idContrato ??
               obj.cuota?.contrato?.idContrato ?? '';

      case 'cuota':
        return obj.cuota?.periodo ?? '';

      default:
        return obj[columna] ?? '';
    }
  }

  titulo(columna: string): string {

    const titulos: Record<string, string> = {
      idContrato: 'ID',
      idCuota: 'ID',
      idPago: 'ID',
      inmueble: 'Inmueble',
      inquilino: 'Inquilino',
      contrato: 'Contrato',
      cuota: 'Cuota',
      periodo: 'Periodo',
      fechaInicio: 'Fecha inicio',
      fechafinal: 'Fecha final',
      fechaVencimiento: 'Vencimiento',
      fechaPago: 'Fecha de pago',
      monto: 'Monto',
      metodoPago: 'Método',
      estado: 'Estado',
      acciones: 'Acciones'
    };

    return titulos[columna] ?? columna;
  }

  buscar(): void {

    if (this.cargando()) return;

    const f = this.form.getRawValue();

    this.cargando.set(true);

    this.service.consultaDinamica(f.idContrato, f.metodo, f.estado)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: data => {
          this.dataSource.data = data;
          this.dataSource.paginator?.firstPage();
        },
        error: () => Swal.fire(
          'Error',
          'No se pudo realizar la consulta',
          'error'
        )
      });
  }

  limpiar(): void {
    this.form.reset();
    this.buscar();
  }

  aplicarFiltroRapido(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;
    this.dataSource.filter = valor.trim().toLowerCase();
    this.dataSource.paginator?.firstPage();
  }
  async anularPago(obj: Pago): Promise<void> {

  if (!this.puedeEditar ||
      this.cargando() ||
      this.anulando() ||
      obj.estado !== 'REGISTRADO') {

    return;
  }

  this.anulando.set(true);

  const resultado = await Swal.fire({

    title: '¿Anular pago?',

    text: `Se anulará el pago N.º ${obj.idPago}
           por S/ ${obj.monto.toFixed(2)}.
           Se recalculará el saldo de la cuota.`,

    icon: 'warning',

    showCancelButton: true,

    confirmButtonText: 'Sí, anular',

    cancelButtonText: 'Cancelar',

    confirmButtonColor: '#B91C1C',

    cancelButtonColor: '#64748B',

    allowOutsideClick: false

  });

  if (!resultado.isConfirmed) {

    this.anulando.set(false);
    return;
  }

  this.service.anularPago(obj.idPago)
    .pipe(finalize(() => this.anulando.set(false)))
    .subscribe({

      next: respuesta => {

        Swal.fire(
          'Pago anulado',
          respuesta.mensaje,
          'success'
        );

        this.buscar();
      },

      error: err => Swal.fire(
        'Error',
        err.error?.message ??
        'No se pudo anular el pago',
        'error'
      )

    });
}
}
