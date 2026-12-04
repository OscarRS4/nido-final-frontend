import { Component, OnInit, AfterViewInit, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TokenService } from '../../security/token.service';
import { MatTooltipModule } from '@angular/material/tooltip';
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

import { MenuComponent } from '../../menu/menu.component';
import { Contrato } from '../../models/contrato';
import { ContratoService } from '../../services/contrato-service';

import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-consulta-contrato',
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
  templateUrl: './consulta-contrato.html',
  styleUrl: './consulta-contrato.css'
})
export class ConsultaContrato implements OnInit, AfterViewInit {

  cargando = signal(false);
  actualizandoEstado = signal(false);

  puedeEditar = false;

  dataSource = new MatTableDataSource<Contrato>([]);

  displayedColumns = [
  'idContrato',
  'inmueble',
  'inquilino',
  'fechaInicio',
  'fechafinal',
  'monto',
  'estado'];

  form;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
  private fb: FormBuilder,
  private service: ContratoService,
  private tokenService: TokenService
) {
  this.form = this.fb.nonNullable.group({
    idInmueble: [-1],
    idInquilino: [-1],
    estado: ['']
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

    this.service.consultaDinamica(f.idInmueble, f.idInquilino, f.estado)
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
  private fechaActual(): string {

  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());

  const anio = partes.find(p => p.type === 'year')?.value;
  const mes = partes.find(p => p.type === 'month')?.value;
  const dia = partes.find(p => p.type === 'day')?.value;

  return `${anio}-${mes}-${dia}`;
}

puedeFinalizar(obj: Contrato): boolean {

  return this.puedeEditar &&
         obj.estado === 'VIGENTE' &&
         !!obj.fechafinal &&
         this.fechaActual() >= obj.fechafinal;
}

puedeRescindir(obj: Contrato): boolean {

  return this.puedeEditar &&
         obj.estado === 'VIGENTE' &&
         !!obj.fechafinal &&
         this.fechaActual() < obj.fechafinal;
}
async cerrarContrato(
  obj: Contrato,
  accion: 'finalizar' | 'rescindir'
): Promise<void> {

  if (this.cargando() || this.actualizandoEstado()) {
    return;
  }

  const finalizar = accion === 'finalizar';

  if (finalizar && !this.puedeFinalizar(obj)) {
    return;
  }

  if (!finalizar && !this.puedeRescindir(obj)) {
    return;
  }

  this.actualizandoEstado.set(true);

  const resultado = await Swal.fire({

    title: finalizar
      ? '¿Finalizar contrato?'
      : '¿Rescindir contrato?',

    text: finalizar
      ? 'Se liberará el inmueble y se conservarán las cuotas y pagos.'
      : 'Se liberará el inmueble y se cancelarán las cuotas futuras sin pagos. Las deudas exigibles se conservarán.',

    icon: 'warning',

    showCancelButton: true,

    confirmButtonText: finalizar
      ? 'Sí, finalizar'
      : 'Sí, rescindir',

    cancelButtonText: 'Cancelar',

    confirmButtonColor: finalizar
      ? '#0D3D4C'
      : '#B91C1C',

    cancelButtonColor: '#64748B',

    allowOutsideClick: false
  });

  if (!resultado.isConfirmed) {
    this.actualizandoEstado.set(false);
    return;
  }

  const peticion = finalizar
    ? this.service.finalizarContrato(obj.idContrato)
    : this.service.rescindirContrato(obj.idContrato);

  peticion
    .pipe(finalize(() =>
      this.actualizandoEstado.set(false)
    ))
    .subscribe({

      next: respuesta => {

        Swal.fire(
          'Operación exitosa',
          respuesta.mensaje ??
            'Contrato actualizado correctamente',
          'success'
        );

        this.buscar();
      },

      error: err => {

        Swal.fire(
          'No se pudo realizar la operación',
          err.error?.message ??
          err.error?.mensaje ??
          'No se pudo actualizar el contrato',
          'error'
        );
      }

    });
}
}
