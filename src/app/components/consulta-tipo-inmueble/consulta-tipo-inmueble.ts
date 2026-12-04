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
    MatDialog,
    MatDialogModule
} from '@angular/material/dialog';

import { EditarTipoInmueble } from '../editar-tipo-inmueble/editar-tipo-inmueble';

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
import { TipoInmueble } from '../../models/tipo-inmueble';
import { TipoInmuebleService } from '../../services/tipo-inmueble-service';

import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-consulta-tipo-inmueble',
  imports: [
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
    MenuComponent,
    MatDialogModule,
  ],
  templateUrl: './consulta-tipo-inmueble.html',
  styleUrl: './consulta-tipo-inmueble.css'
})
export class ConsultaTipoInmueble
  implements OnInit, AfterViewInit {

  cargando = signal(false);
  puedeEditar = false;

  form;

  dataSource = new MatTableDataSource<TipoInmueble>([]);

  displayedColumns: string[] = [
    'idTipoInmueble',
    'nombre',
    'descripcion',
    'estado',
    'acciones'
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private fb: FormBuilder,
    private tipoInmuebleService: TipoInmuebleService,
    private dialog: MatDialog,
    private tokenService: TokenService
) {

    this.form = this.fb.nonNullable.group({
        nombre: [''],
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

    this.buscar();

}

  ngAfterViewInit(): void {

    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

  }

  buscar(): void {

    const { nombre, estado } = this.form.getRawValue();

    this.cargando.set(true);

    this.tipoInmuebleService.consultaDinamica(
      nombre.trim(),
      estado
    )
    .pipe(finalize(() => this.cargando.set(false)))
    .subscribe({

      next: (data) => {

        this.dataSource.data = data;
        this.dataSource.paginator?.firstPage();

      },

      error: () => {

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo consultar los tipos de inmueble',
          confirmButtonColor: '#0D3D4C'
        });

      }

    });

  }

  limpiar(): void {

    this.form.reset({
      nombre: '',
      estado: ''
    });

    this.buscar();

  }

  aplicarFiltroRapido(event: Event): void {

    const valor = (event.target as HTMLInputElement).value;

    this.dataSource.filter = valor.trim().toLowerCase();

    this.dataSource.paginator?.firstPage();

  }
  editarTipoInmueble(obj: TipoInmueble): void {

    if (!this.puedeEditar || this.cargando()) {
        return;
    }

    const dialogRef = this.dialog.open(
        EditarTipoInmueble,
        {
            width: '550px',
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

}