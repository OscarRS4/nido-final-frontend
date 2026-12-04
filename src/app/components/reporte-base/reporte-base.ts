import {
  Component, Input, OnInit, ViewChild,
  AfterViewInit, inject, signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

import { Observable, finalize } from 'rxjs';
import Swal from 'sweetalert2';

import { MenuComponent } from '../../menu/menu.component';

import { PropietarioService } from '../../services/propietario-service';
import { InquilinoService } from '../../services/inquilino-service';
import { InmuebleService } from '../../services/inmueble-service';
import { ContratoService } from '../../services/contrato-service';
import { CuotaService } from '../../services/cuota-service';
import { PagoService } from '../../services/pago-service';

interface FilaReporte {
  id: number;
  detalle: string;
  categoria: string;
  estado: string;
  monto: number;
}

interface ConfigReporte {
  titulo: string;
  descripcion: string;
  categoria: string;
  tituloBarras: string;
  tituloCircular: string;
  monetario: boolean;
  cargar: () => Observable<any[]>;
  convertir: (obj: any) => FilaReporte;
}

@Component({
  selector: 'app-reporte-base',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatInputModule,
    MatFormFieldModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatProgressBarModule,
    BaseChartDirective,
    MenuComponent
  ],
  templateUrl: './reporte-base.html',
  styleUrl: './reporte-base.css'
})
export class ReporteBase implements OnInit, AfterViewInit {

  @Input({ required: true }) modulo!: string;

  private propietarioService = inject(PropietarioService);
  private inquilinoService = inject(InquilinoService);
  private inmuebleService = inject(InmuebleService);
  private contratoService = inject(ContratoService);
  private cuotaService = inject(CuotaService);
  private pagoService = inject(PagoService);

  cargando = signal(false);

  config!: ConfigReporte;

  registros: FilaReporte[] = [];
  filtrados = signal<FilaReporte[]>([]);

  categorias = signal<string[]>([]);
  estados = signal<string[]>([]);

  filtroCategoria = '';
  filtroEstado = '';
  filtroTexto = '';

  dataSource = new MatTableDataSource<FilaReporte>([]);

  displayedColumns: string[] = [];

  colores = [
    '#0D3D4C',
    '#D6A344',
    '#20596A',
    '#65A9A6',
    '#94A3B8',
    '#C97C5D',
    '#8B7DB5'
  ];

  barData = signal<ChartData<'bar'>>({
    labels: [],
    datasets: []
  });

  pieData = signal<ChartData<'doughnut'>>({
    labels: [],
    datasets: []
  });

  barOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  pieOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '60%',
    plugins: {
      legend: {
        position: 'bottom'
      }
    }
  };

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  @ViewChild('graficoBarras', { read: BaseChartDirective })
  graficoBarras?: BaseChartDirective;

  @ViewChild('graficoCircular', { read: BaseChartDirective })
  graficoCircular?: BaseChartDirective;

  ngOnInit(): void {

    this.config = this.obtenerConfiguracion();

    this.displayedColumns = [
      'id',
      'detalle',
      'categoria',
      'estado'
    ];

    if (this.config.monetario) {
      this.displayedColumns.push('monto');
    }

    this.cargar();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  obtenerConfiguracion(): ConfigReporte {

    switch (this.modulo) {

      case 'propietario':
        return {
          titulo: 'Reporte de propietarios',
          descripcion: 'Distribución geográfica y estado de propietarios.',
          categoria: 'Departamento',
          tituloBarras: 'Propietarios por departamento',
          tituloCircular: 'Propietarios por estado',
          monetario: false,
          cargar: () => this.propietarioService.listaPropietario(),
          convertir: obj => ({
            id: obj.idPropietario,
            detalle: `${obj.nombres} ${obj.apellidos}`,
            categoria: obj.ubigeo?.departamento ?? 'Sin ubicación',
            estado: obj.estado,
            monto: 0
          })
        };

      case 'inquilino':
        return {
          titulo: 'Reporte de inquilinos',
          descripcion: 'Distribución geográfica y estado de inquilinos.',
          categoria: 'Departamento',
          tituloBarras: 'Inquilinos por departamento',
          tituloCircular: 'Inquilinos por estado',
          monetario: false,
          cargar: () => this.inquilinoService.listaInquilino(),
          convertir: obj => ({
            id: obj.idInquilino,
            detalle: `${obj.nombres} ${obj.apellidos}`,
            categoria: obj.ubigeo?.departamento ?? 'Sin ubicación',
            estado: obj.estado,
            monto: 0
          })
        };

      case 'inmueble':
        return {
          titulo: 'Reporte de inmuebles',
          descripcion: 'Distribución y disponibilidad de inmuebles.',
          categoria: 'Tipo de inmueble',
          tituloBarras: 'Cantidad por tipo de inmueble',
          tituloCircular: 'Disponibilidad de inmuebles',
          monetario: true,
          cargar: () => this.inmuebleService.listaInmueble(),
          convertir: obj => ({
            id: obj.idInmueble,
            detalle: obj.direccion,
            categoria: obj.idTipoInmueble?.nombre ?? 'Sin tipo',
            estado: obj.estado,
            monto: Number(obj.precio ?? 0)
          })
        };

      case 'contrato':
        return {
          titulo: 'Reporte de contratos',
          descripcion: 'Seguimiento de contratos de alquiler.',
          categoria: 'Mes de inicio',
          tituloBarras: 'Contratos por mes de inicio',
          tituloCircular: 'Contratos por estado',
          monetario: true,
          cargar: () => this.contratoService.listaContrato(),
          convertir: obj => ({
            id: obj.idContrato,
            detalle: `Contrato N.º ${obj.idContrato} - ${
              obj.inquilino?.nombres ?? ''
            } ${obj.inquilino?.apellidos ?? ''}`,
            categoria: obj.fechaInicio?.substring(0, 7) ?? 'Sin fecha',
            estado: obj.estado,
            monto: Number(obj.monto ?? 0)
          })
        };

      case 'cuota':
        return {
          titulo: 'Reporte de cuotas',
          descripcion: 'Seguimiento de cuotas de alquiler por periodo.',
          categoria: 'Periodo',
          tituloBarras: 'Montos de cuotas por periodo',
          tituloCircular: 'Cuotas por estado',
          monetario: true,
          cargar: () => this.cuotaService.listaCuota(),
          convertir: obj => ({
            id: obj.idCuota,
            detalle: `Contrato N.º ${obj.contrato?.idContrato ?? ''}`,
            categoria: obj.periodo,
            estado: obj.estado,
            monto: Number(obj.monto ?? 0)
          })
        };

      case 'pago':
        return {
          titulo: 'Reporte de pagos',
          descripcion: 'Análisis de ingresos y métodos de pago.',
          categoria: 'Mes de pago',
          tituloBarras: 'Ingresos mensuales',
          tituloCircular: 'Ingresos por método de pago',
          monetario: true,
          cargar: () => this.pagoService.listaPago(),
          convertir: obj => ({
            id: obj.idPago,
            detalle: obj.metodoPago ?? 'Sin método',
            categoria: obj.fechaPago?.substring(0, 7) ?? 'Sin fecha',
            estado: obj.estado,
            monto: Number(obj.monto ?? 0)
          })
        };

      default:
        throw new Error('Módulo de reporte no válido');
    }
  }

  cargar(): void {

    if (this.cargando()) return;

    this.cargando.set(true);

    this.config.cargar()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: data => {

          this.registros = data.map(
            obj => this.config.convertir(obj)
          );

          this.categorias.set(
            [...new Set(this.registros.map(x => x.categoria))]
              .sort()
          );

          this.estados.set(
            [...new Set(this.registros.map(x => x.estado))]
              .sort()
          );

          this.aplicarFiltros();
        },
        error: () => Swal.fire(
          'Error',
          'No se pudo cargar la información del reporte',
          'error'
        )
      });
  }

  aplicarFiltros(): void {

    const texto = this.filtroTexto.trim().toLowerCase();

    const resultado = this.registros.filter(x =>

      (!this.filtroCategoria ||
        x.categoria === this.filtroCategoria) &&

      (!this.filtroEstado ||
        x.estado === this.filtroEstado) &&

      (!texto ||
        `${x.id} ${x.detalle} ${x.categoria} ${x.estado}`
          .toLowerCase().includes(texto))
    );

    this.filtrados.set(resultado);
    this.dataSource.data = resultado;

    this.dataSource.paginator?.firstPage();

    this.generarGraficos();
  }

  limpiar(): void {

    this.filtroCategoria = '';
    this.filtroEstado = '';
    this.filtroTexto = '';

    this.aplicarFiltros();
  }

  get totalMonto(): number {

    return this.filtrados()
      .filter(x => this.modulo !== 'pago' ||
                   x.estado === 'REGISTRADO')
      .reduce((total, x) => total + x.monto, 0);
  }

  get cantidadCategorias(): number {

    return new Set(
      this.filtrados().map(x => x.categoria)
    ).size;
  }

  get etiquetaMonto(): string {

    switch (this.modulo) {

      case 'inmueble':
        return 'Valor mensual de alquiler';

      case 'contrato':
        return 'Suma de montos mensuales';

      case 'cuota':
        return 'Monto total de cuotas';

      case 'pago':
        return 'Ingresos registrados';

      default:
        return 'Total';
    }
  }

  generarGraficos(): void {

    const barras = new Map<string, number>();
    const circular = new Map<string, number>();

    const sumarMonto =
      this.modulo === 'cuota' ||
      this.modulo === 'pago';

    for (const fila of this.filtrados()) {

      if (this.modulo === 'pago' &&
          fila.estado !== 'REGISTRADO') {
        continue;
      }

      const valor = sumarMonto ? fila.monto : 1;

      barras.set(
        fila.categoria,
        (barras.get(fila.categoria) ?? 0) + valor
      );

      const clave = this.modulo === 'pago'
        ? fila.detalle
        : fila.estado;

      const valorCircular = this.modulo === 'pago'
        ? fila.monto
        : 1;

      circular.set(
        clave,
        (circular.get(clave) ?? 0) + valorCircular
      );
    }

    const labels = [...barras.keys()].sort();

    this.barData.set({
      labels,
      datasets: [{
        label: sumarMonto ? 'Monto (S/)' : 'Cantidad',
        data: labels.map(x => barras.get(x) ?? 0),
        backgroundColor: '#20596A',
        borderRadius: 6,
        maxBarThickness: 65
      }]
    });

    this.pieData.set({
      labels: [...circular.keys()],
      datasets: [{
        data: [...circular.values()],
        backgroundColor: [...circular.keys()]
          .map((_, i) => this.colores[i % this.colores.length]),
        borderWidth: 2,
        borderColor: '#FFFFFF'
      }]
    });
  }

  exportarExcel(): void {

    if (!this.filtrados().length) return;

    const datos = this.filtrados().map(x => {

      const fila: Record<string, string | number> = {
        ID: x.id,
        Detalle: x.detalle,
        [this.config.categoria]: x.categoria,
        Estado: x.estado
      };

      if (this.config.monetario) {
        fila['Monto (S/)'] = x.monto;
      }

      return fila;
    });

    const hoja = XLSX.utils.json_to_sheet(datos);

    hoja['!cols'] = [
      { wch: 10 },
      { wch: 45 },
      { wch: 25 },
      { wch: 18 },
      { wch: 18 }
    ];

    const libro = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      libro, hoja, 'Reporte'
    );

    XLSX.writeFile(
      libro,
      `Nido-reporte-${this.modulo}.xlsx`
    );
  }

  exportarPdf(): void {

    if (!this.filtrados().length) return;

    const doc = new jsPDF('landscape');

    doc.setFillColor(13, 61, 76);
    doc.rect(0, 0, 297, 32, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(23);
    doc.text('NIDO', 14, 13);

    doc.setFontSize(13);
    doc.text(this.config.titulo, 14, 24);

    doc.setTextColor(50, 50, 50);
    doc.setFontSize(10);

    doc.text(
      `Fecha: ${new Date().toLocaleDateString('es-PE')}`,
      14, 42
    );

    doc.text(
      `Total de registros: ${this.filtrados().length}`,
      14, 49
    );

    doc.text(
      `Estado: ${this.filtroEstado || 'Todos'}`,
      100, 42
    );

    doc.text(
      `Categoria: ${this.filtroCategoria || 'Todas'}`,
      100, 49
    );

    if (this.config.monetario) {
      doc.text(
        `${this.etiquetaMonto}: S/ ${this.totalMonto.toFixed(2)}`,
        14, 56
      );
    }

    const imagenBarras =
      this.graficoBarras?.chart?.toBase64Image();

    const imagenCircular =
      this.graficoCircular?.chart?.toBase64Image();

    if (imagenBarras && imagenCircular) {

      doc.setFontSize(11);

      doc.text(this.config.tituloBarras, 14, 69);
      doc.text(this.config.tituloCircular, 158, 69);

      doc.addImage(
        imagenBarras, 'PNG', 14, 75, 135, 80
      );

      doc.addImage(
        imagenCircular, 'PNG', 158, 75, 125, 80
      );

      doc.addPage();
    }

    const columnas = [
      'ID',
      'Detalle',
      this.config.categoria,
      'Estado'
    ];

    if (this.config.monetario) {
      columnas.push('Monto (S/)');
    }

    const filas = this.filtrados().map(x => {

      const fila = [
        String(x.id),
        x.detalle,
        x.categoria,
        x.estado
      ];

      if (this.config.monetario) {
        fila.push(x.monto.toFixed(2));
      }

      return fila;
    });

    autoTable(doc, {
      startY: imagenBarras && imagenCircular ? 20 : 65,
      head: [columnas],
      body: filas,
      theme: 'striped',
      headStyles: {
        fillColor: [13, 61, 76]
      },
      styles: {
        fontSize: 9
      }
    });

    const paginas = doc.getNumberOfPages();

    for (let i = 1; i <= paginas; i++) {

      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(100);

      doc.text(
        `Nido - Gestion inmobiliaria | Pagina ${i} de ${paginas}`,
        14, 202
      );
    }

    doc.save(`Nido-reporte-${this.modulo}.pdf`);
  }
}