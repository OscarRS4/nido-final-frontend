import {
    Component, Input, OnChanges,
    AfterViewInit, ViewChild
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';

@Component({
    selector: 'app-tabla-portal',
    standalone: true,
    imports: [
        CommonModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatFormFieldModule,
        MatInputModule,
        MatIconModule,
        MatProgressBarModule
    ],
    templateUrl: './tabla-portal.html',
    styleUrl: './tabla-portal.css'
})
export class TablaPortal implements OnChanges, AfterViewInit {

    @Input() titulo = '';
    @Input() columnas: {
        campo: string;
        titulo: string;
        tipo?: string;
    }[] = [];

    @Input() datos: any[] = [];
    @Input() cargando = false;

    dataSource = new MatTableDataSource<any>();

    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

    get displayedColumns(): string[] {
        return this.columnas.map(c => c.campo);
    }

    ngOnChanges(): void {
        this.dataSource.data = this.datos;
    }

    ngAfterViewInit(): void {
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
    }

    filtrar(event: Event): void {
        const valor = (event.target as HTMLInputElement).value;

        this.dataSource.filter = valor.trim().toLowerCase();
        this.paginator?.firstPage();
    }
}