import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule
} from '@angular/forms';
import {
    MatSlideToggleModule,
    MatSlideToggleChange
} from '@angular/material/slide-toggle';

import {
    MatDialog,
    MatDialogModule
} from '@angular/material/dialog';

import { EditarInmueble } from '../editar-inmueble/editar-inmueble';

import { TokenService } from '../../security/token.service';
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

import { Inmueble } from '../../models/inmueble';
import { Propietario } from '../../models/propietario';
import { TipoInmueble } from '../../models/tipo-inmueble';

import { InmuebleService } from '../../services/inmueble-service';
import { PropietarioService } from '../../services/propietario-service';
import { TipoInmuebleService } from '../../services/tipo-inmueble-service';

import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-consulta-inmueble',
  imports: [
    MatSlideToggleModule,
    MatDialogModule,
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
  templateUrl: './consulta-inmueble.html',
  styleUrl: './consulta-inmueble.css'
})
export class ConsultaInmueble
  implements OnInit, AfterViewInit {

  cargando = signal(false);
  actualizandoEstado = signal(false);

  puedeEditar = false;

  lstPropietarios = signal<Propietario[]>([]);
  lstTipos = signal<TipoInmueble[]>([]);

  dataSource = new MatTableDataSource<Inmueble>([]);

  displayedColumns: string[] = [

    'idInmueble',
    'propietario',
    'tipoInmueble',
    'distrito',
    'direccion',
    'area',
    'habitaciones',
    'precio',
    'estado',
    'acciones'

];

  form;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private fb: FormBuilder,
    private inmuebleService: InmuebleService,
    private propietarioService: PropietarioService,
    private tipoInmuebleService: TipoInmuebleService,
    private dialog: MatDialog,
    private tokenService: TokenService
) {

    this.form = this.fb.nonNullable.group({

        idPropietario: [-1],
        idTipoInmueble: [-1],
        distrito: [''],
        estado: ['']

    });

}

  ngOnInit(): void {
    this.puedeEditar = this.tokenService
    .getAuthorities()
    .some(rol =>
        ['ADMIN', 'JEFE'].includes(
            rol.toUpperCase().replace(/^ROLE_/, '')
        )
    );

    this.propietarioService
      .consultaDinamica('', '', '')
      .subscribe({
        next: data => this.lstPropietarios.set(data),
        error: () => this.errorCarga('propietarios')
      });

    this.tipoInmuebleService.listaTipoInmueble()
      .subscribe({
        next: data => this.lstTipos.set(data),
        error: () => this.errorCarga('tipos de inmueble')
      });

    this.dataSource.sortingDataAccessor = (obj, columna) => {

      switch (columna) {

        case 'idInmueble':
          return obj.idInmueble ?? 0;

        case 'propietario':
          return `${obj.propietario?.nombres ?? ''}
                  ${obj.propietario?.apellidos ?? ''}`
                  .toLowerCase();

        case 'tipoInmueble':
          return obj.idTipoInmueble?.nombre?.toLowerCase() ?? '';

        case 'distrito':
          return obj.ubigeo?.distrito?.toLowerCase() ?? '';

        case 'direccion':
          return obj.direccion?.toLowerCase() ?? '';

        case 'area':
          return obj.area ?? 0;

        case 'habitaciones':
          return obj.habitaciones ?? 0;

        case 'precio':
          return obj.precio ?? 0;

        case 'estado':
          return obj.estado ?? '';

        default:
          return '';

      }

    };

    this.dataSource.filterPredicate = (obj, filtro) => {

      const texto = [

        obj.idInmueble,
        obj.propietario?.nombres,
        obj.propietario?.apellidos,
        obj.idTipoInmueble?.nombre,
        obj.ubigeo?.departamento,
        obj.ubigeo?.provincia,
        obj.ubigeo?.distrito,
        obj.direccion,
        obj.descripcion,
        obj.area,
        obj.habitaciones,
        obj.precio,
        obj.estado

      ].join(' ').toLowerCase();

      return texto.includes(filtro);

    };

    this.buscar();
    

  }

  ngAfterViewInit(): void {

    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

  }

  errorCarga(nombre: string): void {

    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'No se pudo cargar ' + nombre,
      confirmButtonColor: '#0D3D4C'
    });

  }

  buscar(): void {

    if (this.cargando()) return;

    const f = this.form.getRawValue();

    this.cargando.set(true);

    this.inmuebleService.consultaDinamica(

      f.idPropietario,
      f.idTipoInmueble,
      f.distrito.trim(),
      f.estado

    )
    .pipe(finalize(() => this.cargando.set(false)))
    .subscribe({

      next: data => {

        this.dataSource.data = data;
        this.dataSource.paginator?.firstPage();

      },

      error: () => {

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo consultar los inmuebles',
          confirmButtonColor: '#0D3D4C'
        });

      }

    });

  }

  limpiar(): void {

    this.form.reset({

      idPropietario: -1,
      idTipoInmueble: -1,
      distrito: '',
      estado: ''

    });

    this.buscar();

  }

  aplicarFiltroRapido(event: Event): void {

    const valor = (event.target as HTMLInputElement).value;

    this.dataSource.filter = valor.trim().toLowerCase();

    this.dataSource.paginator?.firstPage();

  }
  editarInmueble(obj: Inmueble): void {

    if (!this.puedeEditar
        || this.cargando()
        || this.actualizandoEstado()) {

        return;

    }

    const dialogRef = this.dialog.open(
        EditarInmueble,
        {
            width: '760px',
            maxWidth: '95vw',
            disableClose: true,
            data: obj
        }
    );

    dialogRef.afterClosed().subscribe(resultado => {

        if (resultado === true) {

            this.buscar();

        }

    });

}
async cambiarEstado(
    obj: Inmueble,
    event: MatSlideToggleChange
): Promise<void> {

    const estadoAnterior = obj.estado;

    const nuevoEstado =
        event.checked ? 'DISPONIBLE' : 'INACTIVO';

    event.source.checked =
        estadoAnterior !== 'INACTIVO';

    if (!this.puedeEditar
        || this.cargando()
        || this.actualizandoEstado()
        || obj.estado === 'ALQUILADO'
        || obj.idInmueble == null) {

        return;

    }

    this.actualizandoEstado.set(true);

    const resultado = await Swal.fire({

        icon: 'warning',

        title: nuevoEstado === 'INACTIVO'
            ? '¿Desactivar inmueble?'
            : '¿Reactivar inmueble?',

        text: nuevoEstado === 'INACTIVO'

            ? 'El inmueble no estará disponible para nuevos contratos.'

            : 'El inmueble volverá a estar disponible para alquiler.',

        showCancelButton: true,

        confirmButtonText: 'Sí, continuar',
        cancelButtonText: 'Cancelar',

        confirmButtonColor: '#0D3D4C',
        cancelButtonColor: '#64748B'

    });

    if (!resultado.isConfirmed) {

        this.actualizandoEstado.set(false);
        return;

    }

    this.inmuebleService
        .cambiarEstado(obj.idInmueble, nuevoEstado)
        .pipe(finalize(() => {

            this.actualizandoEstado.set(false);

        }))
        .subscribe({

            next: () => {

                obj.estado = nuevoEstado;

                event.source.checked =
                    nuevoEstado !== 'INACTIVO';

                this.buscar();

                Swal.fire({

                    icon: 'success',
                    title: 'Estado actualizado',
                    text: 'Operación realizada correctamente',
                    confirmButtonColor: '#0D3D4C'

                });

            },

            error: err => {

                event.source.checked =
                    estadoAnterior !== 'INACTIVO';

                Swal.fire({

                    icon: 'error',

                    title: 'No se pudo cambiar el estado',

                    text: err.error?.mensaje
                        || err.error?.detail
                        || err.error?.message
                        || (err.status === 409
                            ? 'Verifique los contratos y el estado del propietario.'
                            : 'Ocurrió un error en la operación'),

                    confirmButtonColor: '#0D3D4C'

                });

            }

        });

}

}