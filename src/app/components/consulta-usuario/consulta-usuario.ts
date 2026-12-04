import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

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

import { finalize } from 'rxjs';
import Swal from 'sweetalert2';
import { MatSlideToggleModule, MatSlideToggleChange} from '@angular/material/slide-toggle';

import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { EditarUsuario } from '../editar-usuario/editar-usuario';
import { TokenService } from '../../security/token.service';


import { MenuComponent } from '../../menu/menu.component';
import { UsuarioService } from '../../services/usuario-service';
import { RolService } from '../../services/rol-service';
import { UsuarioConsulta } from '../../models/usuario-consulta';
import { Rol } from '../../models/rol';

@Component({
    selector: 'app-consulta-usuario',
    standalone: true,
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
    templateUrl: './consulta-usuario.html',
    styleUrl: './consulta-usuario.css'
})
export class ConsultaUsuario implements OnInit {

    formsConsulta: FormGroup;

    lstRoles: Rol[] = [];
    idUsuarioSesion = 0;

    actualizandoEstado = false;
    cargando = false;

    dataSource = new MatTableDataSource<UsuarioConsulta>([]);

    displayedColumns: string[] = [
    'idUsuario',
    'nombreCompleto',
    'dni',
    'login',
    'correo',
    'rol',
    'estado',
    'fechaRegistro',
    'acciones'
    ];

    @ViewChild(MatPaginator)
    paginator!: MatPaginator;

    @ViewChild(MatSort)
    sort!: MatSort;

    constructor(
        private formBuilder: FormBuilder,
        private usuarioService: UsuarioService,
        private rolService: RolService,
        private cdr: ChangeDetectorRef,
        private tokenService: TokenService,
        private dialog: MatDialog
    ) {

    this.formsConsulta = this.formBuilder.group({
        nombre: [''],
        dni: [''],
        idRol: [-1],
        estado: ['']
    });

    this.idUsuarioSesion =
        Number(this.tokenService.getPayload()?.idUsuario);
}

    ngOnInit(): void {

        this.cargarRoles();
        this.buscar();

    }

    ngAfterViewInit(): void {

        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;

    }

    cargarRoles(): void {

        this.rolService.listaActivos().subscribe({

            next: (data) => {
                this.lstRoles = data.filter(rol => ['ADMIN', 'JEFE', 'ASISTENTE'].includes(rol.nombre));
                this.cdr.detectChanges();
            },

            error: () => {
                Swal.fire(
                    'Error',
                    'No se pudieron cargar los roles',
                    'error'
                );
            }

        });

    }

    buscar(): void {

        if (this.cargando) {
            return;
        }

        this.cargando = true;

        const filtros = this.formsConsulta.getRawValue();

        this.usuarioService.consultaDinamica(
            filtros.nombre.trim(),
            filtros.dni.trim(),
            filtros.idRol,
            filtros.estado
        )
        .pipe(
            finalize(() => {
                this.cargando = false;
                this.cdr.detectChanges();
            })
        )
        .subscribe({

            next: (data) => {

                this.dataSource.data = data;

                this.dataSource.paginator?.firstPage();

            },

            error: () => {

                this.dataSource.data = [];

                Swal.fire(
                    'Error',
                    'No se pudo realizar la consulta',
                    'error'
                );

            }

        });

    }

    limpiar(): void {

        this.formsConsulta.reset({
            nombre: '',
            dni: '',
            idRol: -1,
            estado: ''
        });

        this.dataSource.filter = '';

        this.buscar();

    }

    aplicarFiltroRapido(event: Event): void {

        const valor = (event.target as HTMLInputElement).value;

        this.dataSource.filter = valor.trim().toLowerCase();

        this.dataSource.paginator?.firstPage();

    }
    async cambiarEstado(
    usuario: UsuarioConsulta,
    event: MatSlideToggleChange
): Promise<void> {

    const estadoAnterior = usuario.estado;

    const nuevoEstado = event.checked
        ? 'ACTIVO'
        : 'INACTIVO';

    // Mantener el estado anterior hasta confirmar

    event.source.checked = estadoAnterior === 'ACTIVO';

    if (this.actualizandoEstado || this.cargando) {
        return;
    }

    this.actualizandoEstado = true;

    const resultado = await Swal.fire({
        title: nuevoEstado === 'ACTIVO'
            ? '¿Activar usuario?'
            : '¿Desactivar usuario?',

        text: nuevoEstado === 'ACTIVO'
            ? 'El usuario podrá acceder nuevamente al sistema.'
            : 'El usuario ya no podrá acceder al sistema.',

        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, confirmar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#0D3D4C',
        cancelButtonColor: '#64748B'
    });

    if (!resultado.isConfirmed) {

        this.actualizandoEstado = false;
        this.cdr.detectChanges();

        return;
    }

    this.usuarioService.cambiarEstado(
        usuario.idUsuario,
        nuevoEstado
    )
    .pipe(finalize(() => {

        this.actualizandoEstado = false;
        this.cdr.detectChanges();

    }))
    .subscribe({

        next: () => {

            usuario.estado = nuevoEstado;

            event.source.checked =
                nuevoEstado === 'ACTIVO';

            Swal.fire({
                icon: 'success',
                title: 'Estado actualizado',
                timer: 1500,
                showConfirmButton: false
            });

            this.buscar();
        },

        error: err => {

            event.source.checked =
                estadoAnterior === 'ACTIVO';

            Swal.fire(
                'No se pudo actualizar',
                err.error?.mensaje ||
                err.error?.detail ||
                err.error?.message ||
                'Verifica las restricciones del usuario.',
                'error'
            );
        }
    });
    }
    editarUsuario(usuario: UsuarioConsulta): void {

    const dialogRef = this.dialog.open(
        EditarUsuario,
        {
            width: '650px',
            maxWidth: '95vw',
            disableClose: true,
            data: {
                idUsuario: usuario.idUsuario
            }
        }
    );

    dialogRef.afterClosed().subscribe(resultado => {

        if (resultado === true) {
            this.buscar();
        }
    });
}

}