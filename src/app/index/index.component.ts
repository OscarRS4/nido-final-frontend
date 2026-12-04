import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { TokenService } from '../security/token.service';
import { Opcion } from '../security/opcion';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MenuComponent } from '../menu/menu.component';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

import { DashboardService } from '../services/dashboard-service';

import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';

@Component({
  selector: 'app-index',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MenuComponent,
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    BaseChartDirective
  ],
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css']
})
export class IndexComponent implements OnInit {

  isLogged = false;
  nombreUsuario = "";
  roles: string[] = [];
  accesos: Opcion[] = [];
  accesosRapidos: Opcion[] = [];

  fechaActual = new Date();

  // Indicadores del dashboard

  totalInmuebles: number | null = null;
  totalContratos: number | null = null;
  totalInquilinos: number | null = null;
  ingresosMes: number | null = null;

  cargando = false;
  datosCargados = false;
  errorDashboard = false;

  // Gráfico de ingresos mensuales

  ingresosChartData: ChartData<'bar'> = {
    labels: [
      'Ene', 'Feb', 'Mar', 'Abr',
      'May', 'Jun', 'Jul', 'Ago',
      'Sep', 'Oct', 'Nov', 'Dic'
    ],
    datasets: [
      {
        label: 'Ingresos mensuales',
        data: [],
        backgroundColor: '#20596A',
        hoverBackgroundColor: '#0D3D4C',
        borderRadius: 6,
        maxBarThickness: 35
      }
    ]
  };

  ingresosChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            'S/ ' + Number(context.raw).toFixed(2)
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => 'S/ ' + value
        },
        grid: {
          color: '#E3EAEC'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  // Gráfico de estado de inmuebles

  inmueblesChartData: ChartData<'doughnut'> = {
    labels: ['Disponibles', 'Alquilados'],
    datasets: [
      {
        data: [],
        backgroundColor: [
          '#D6A344',
          '#20596A'
        ],
        borderColor: '#FFFFFF',
        borderWidth: 3,
        hoverOffset: 6
      }
    ]
  };

  inmueblesChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 20,
          color: '#647478'
        }
      }
    }
  };

  constructor(
    private tokenService: TokenService,
    private router: Router,
    private dashboardService: DashboardService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {

    console.log("ngOnInit() >> IndexComponent");

    if (this.tokenService.getToken()) {

      this.isLogged = true;

      this.nombreUsuario =
        this.tokenService.getUserNameComplete() || '';

      this.roles = this.tokenService.getAuthorities();

      this.accesos = this.tokenService.getOpciones();

      this.cargarAccesosRapidos();

      this.cargarDashboard();

      console.log("Usuario:", this.nombreUsuario);
      console.log("Roles:", this.roles);
      console.log("Opciones:", this.accesos);
      console.log("Accesos rápidos:", this.accesosRapidos);

    } else {

      this.isLogged = false;
      this.nombreUsuario = '';
      this.roles = [];
      this.accesos = [];

      console.log("Usuario sin sesión activa");

      this.router.navigate(['/login']);

    }

  }

  cargarDashboard(): void {

    console.log("cargarDashboard() >> IndexComponent");

    this.cargando = true;
    this.errorDashboard = false;

    this.dashboardService.obtenerResumen().subscribe({

      next: (data) => {

        console.log("Datos del dashboard:", data);

        // Indicadores

        this.totalInmuebles = data.totalInmuebles;
        this.totalContratos = data.contratosActivos;
        this.totalInquilinos = data.totalInquilinos;
        this.ingresosMes = data.ingresosMes;

        // Gráfico de ingresos

        this.ingresosChartData = {
          ...this.ingresosChartData,
          datasets: [
            {
              ...this.ingresosChartData.datasets[0],
              data: data.ingresosMensuales
            }
          ]
        };

        // Gráfico de inmuebles

        this.inmueblesChartData = {
          ...this.inmueblesChartData,
          datasets: [
            {
              ...this.inmueblesChartData.datasets[0],
              data: [
                data.inmueblesDisponibles,
                data.inmueblesAlquilados
              ]
            }
          ]
        };

        this.datosCargados = true;
        this.cargando = false;

        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error("Error al cargar dashboard:", error);

        this.cargando = false;
        this.datosCargados = false;
        this.errorDashboard = true;

        this.cdr.detectChanges();

      }

    });

  }

  cargarAccesosRapidos(): void {

    const rutas = [
      'registraInmueble',
      'registraContrato',
      'registraPago',
      'registraInquilino'
    ];

    this.accesosRapidos = this.accesos.filter(
      item => rutas.includes(item.ruta ?? '')
    );

  }

  iniciales(): string {

    return this.nombreUsuario
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(nombre => nombre.charAt(0))
      .join('')
      .toUpperCase();

  }

  formatoNombre(nombre?: string): string {

    return (nombre ?? '')
      .replace(/([a-záéíóú])([A-Z])/g, '$1 $2');

  }

  icono(ruta?: string): string {

    switch (ruta) {

      case 'registraInmueble':
        return 'apartment';

      case 'registraContrato':
        return 'description';

      case 'registraPago':
        return 'payments';

      case 'registraInquilino':
        return 'person_add';

      default:
        return 'dashboard';

    }

  }

}