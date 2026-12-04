import {
    Component,
    OnInit,
    AfterViewInit,
    ViewChild,
    ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import {
    FormBuilder,
    FormGroup,
    ReactiveFormsModule
} from '@angular/forms';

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

import { MenuComponent } from '../../menu/menu.component';
import { PropietarioService } from '../../services/propietario-service';
import { Propietario } from '../../models/propietario';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSlideToggleChange, MatSlideToggleModule } from '@angular/material/slide-toggle';
import { TokenService } from '../../security/token.service';
import { EditarPersona } from '../editar-persona/editar-persona';

@Component({
    selector: 'app-consulta-propietario',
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
    templateUrl: './consulta-propietario.html',
    styleUrl: './consulta-propietario.css'
})
export class ConsultaPropietario
    implements OnInit, AfterViewInit {

    formsConsulta: FormGroup;

    cargando = false;
    actualizandoEstado = false;
    puedeEditar = false;

    dataSource = new MatTableDataSource<Propietario>([]);

    displayedColumns: string[] = [
    'idPropietario',
    'nombreCompleto',
    'dni',
    'telefono',
    'correo',
    'direccion',
    'ubigeo',
    'estado',
    'acciones'
];

    @ViewChild(MatPaginator)
    paginator!: MatPaginator;

    @ViewChild(MatSort)
    sort!: MatSort;

    constructor(
    private formBuilder: FormBuilder,
    private propietarioService: PropietarioService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog,
    private tokenService: TokenService
) {

    this.formsConsulta = this.formBuilder.group({
        nombre: [''],
        dni: [''],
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

        this.dataSource.sortingDataAccessor = (item, propiedad) => {

            switch (propiedad) {

                case 'nombreCompleto':
                    return `${item.nombres} ${item.apellidos}`
                        .toLowerCase();

                case 'ubigeo':
                    return this.formatoUbigeo(item).toLowerCase();

                default:
                    const valor =
                        item[propiedad as keyof Propietario];

                    return typeof valor === 'number'
                        ? valor
                        : String(valor ?? '').toLowerCase();
            }

        };

        this.dataSource.filterPredicate = (item, filtro) => {

            const texto = [
                item.idPropietario,
                item.nombres,
                item.apellidos,
                item.dni,
                item.telefono,
                item.correo,
                item.direccion,
                this.formatoUbigeo(item),
                item.estado
            ].join(' ').toLowerCase();

            return texto.includes(filtro);

        };

        this.buscar();

    }

    ngAfterViewInit(): void {

        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;

    }

    formatoUbigeo(obj: Propietario): string {

        if (!obj.ubigeo) {
            return 'Sin ubicación';
        }

        return `${obj.ubigeo.departamento} / `
            + `${obj.ubigeo.provincia} / `
            + `${obj.ubigeo.distrito}`;

    }

    buscar(): void {

        if (this.cargando) {
            return;
        }

        this.cargando = true;

        const filtros = this.formsConsulta.getRawValue();

        this.propietarioService.consultaDinamica(
            filtros.nombre.trim(),
            filtros.dni.trim(),
            filtros.estado
        )
        .pipe(finalize(() => {
            this.cargando = false;
            this.cdr.detectChanges();
        }))
        .subscribe({

            next: (data) => {

                this.dataSource.data = data;

                this.dataSource.paginator?.firstPage();

            },

            error: (err) => {

                this.dataSource.data = [];

                Swal.fire({
                    icon: 'error',
                    title: 'Error de consulta',
                    text: err.status === 403
                        ? 'No tiene permisos para realizar la consulta'
                        : 'No se pudieron consultar los propietarios',
                    confirmButtonColor: '#0D3D4C'
                });

            }

        });

    }

    limpiar(): void {

        this.formsConsulta.reset({
            nombre: '',
            dni: '',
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
    editarPropietario(obj: Propietario): void {

    if (!this.puedeEditar || obj.idPropietario == null) {
        return;
    }

    const dialogRef = this.dialog.open(EditarPersona, {

        width: '720px',
        maxWidth: '95vw',
        disableClose: true,

        data: {
            tipo: 'propietario',
            id: obj.idPropietario,
            persona: obj
        }

    });

    dialogRef.afterClosed().subscribe(resultado => {

        if (resultado === true) {
            this.buscar();
        }

    });

    }
    async cambiarEstado(
    obj: Propietario,
    event: MatSlideToggleChange
): Promise<void> {

    const estadoAnterior = obj.estado;

    const nuevoEstado =
        event.checked ? 'ACTIVO' : 'INACTIVO';

    event.source.checked =
        estadoAnterior === 'ACTIVO';

    if (!this.puedeEditar
        || this.actualizandoEstado
        || this.cargando
        || obj.idPropietario == null) {

        return;
    }

    this.actualizandoEstado = true;

    const resultado = await Swal.fire({

        icon: 'warning',

        title: nuevoEstado === 'ACTIVO'
            ? '¿Activar propietario?'
            : '¿Desactivar propietario?',

        text: nuevoEstado === 'INACTIVO'
            ? 'También se desactivará su cuenta de acceso.'
            : 'También se activará su cuenta vinculada.',

        showCancelButton: true,

        confirmButtonText: 'Sí, continuar',
        cancelButtonText: 'Cancelar',

        confirmButtonColor: '#0D3D4C',
        cancelButtonColor: '#64748B'

    });

    if (!resultado.isConfirmed) {

        this.actualizandoEstado = false;
        this.cdr.detectChanges();
        return;

    }

    this.propietarioService
        .cambiarEstado(obj.idPropietario, nuevoEstado)
        .pipe(finalize(() => {

            this.actualizandoEstado = false;
            this.cdr.detectChanges();

        }))
        .subscribe({

            next: () => {

                obj.estado = nuevoEstado;

                event.source.checked =
                    nuevoEstado === 'ACTIVO';

                this.buscar();

                Swal.fire({
                    icon: 'success',
                    title: 'Estado actualizado',
                    text: 'Operación realizada correctamente',
                    confirmButtonColor: '#0D3D4C'
                });

            },

            error: (err) => {

                event.source.checked =
                    estadoAnterior === 'ACTIVO';

                Swal.fire({

                    icon: 'error',
                    title: 'No se pudo cambiar el estado',

                    text: err.status === 409

                        ? 'El propietario tiene contratos vigentes.'

                        : err.error?.mensaje
                        || err.error?.message
                        || 'Ocurrió un error en la operación',

                    confirmButtonColor: '#0D3D4C'

                });

            }

        });

    }

}