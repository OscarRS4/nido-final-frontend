import {
    Component,
    OnInit,
    ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';

import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

import { MenuComponent } from '../../menu/menu.component';
import { PortalService } from '../../services/portal-service';
import { PortalResumen } from '../../models/portal';

@Component({
    selector: 'app-dashboard-portal',
    standalone: true,
    imports: [
        CommonModule,
        RouterLink,
        MatIconModule,
        MatButtonModule,
        MatProgressBarModule,
        BaseChartDirective,
        MenuComponent
    ],
    templateUrl: './dashboard-portal.html',
    styleUrl: './dashboard-portal.css'
})
export class DashboardPortal implements OnInit {

    resumen?: PortalResumen;

    cargando = false;

    indicadores: {
        titulo: string;
        valor: number;
        icono: string;
        moneda?: boolean;
    }[] = [];

    accesos: {
        titulo: string;
        descripcion: string;
        icono: string;
        ruta: string;
    }[] = [];

    doughnutData: ChartData<'doughnut'> = {
        labels: [],
        datasets: []
    };

    barData: ChartData<'bar'> = {
        labels: [],
        datasets: []
    };

    doughnutOptions: ChartOptions<'doughnut'> = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
            legend: {
                position: 'bottom'
            }
        }
    };

    barOptions: ChartOptions<'bar'> = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            }
        },
        scales: {
            y: {
                beginAtZero: true
            }
        }
    };

    constructor(
        private portalService: PortalService,
        private cdr: ChangeDetectorRef
    ) {}

    get esPropietario(): boolean {
        return this.resumen?.rol === 'PROPIETARIO';
    }

    ngOnInit(): void {
        this.cargarDashboard();
    }

    cargarDashboard(): void {

        this.cargando = true;

        this.portalService.resumen()
            .pipe(finalize(() => {
                this.cargando = false;
                this.cdr.detectChanges();
            }))
            .subscribe({
                next: data => {

                    this.resumen = data;

                    this.generarIndicadores();
                    this.generarGraficos();
                    this.generarAccesos();

                },
                error: err => {

                    Swal.fire(
                        'Error',
                        err.error?.mensaje ||
                        'No se pudo cargar el dashboard',
                        'error'
                    );

                }
            });
    }

    generarIndicadores(): void {

        const r = this.resumen!;

        if (this.esPropietario) {

            this.indicadores = [
                {
                    titulo: 'Mis inmuebles',
                    valor: r.totalInmuebles ?? 0,
                    icono: 'apartment'
                },
                {
                    titulo: 'Inmuebles alquilados',
                    valor: r.inmueblesAlquilados ?? 0,
                    icono: 'key'
                },
                {
                    titulo: 'Inmuebles disponibles',
                    valor: r.inmueblesDisponibles ?? 0,
                    icono: 'home'
                },
                {
                    titulo: 'Contratos vigentes',
                    valor: r.contratosVigentes,
                    icono: 'description'
                },
                {
                    titulo: 'Ingresos recibidos',
                    valor: r.totalPagado,
                    icono: 'payments',
                    moneda: true
                },
                {
                    titulo: 'Saldo por cobrar',
                    valor: r.saldoPendiente,
                    icono: 'account_balance_wallet',
                    moneda: true
                }
            ];

        } else {

            this.indicadores = [
                {
                    titulo: 'Mis contratos',
                    valor: r.totalContratos,
                    icono: 'description'
                },
                {
                    titulo: 'Contratos vigentes',
                    valor: r.contratosVigentes,
                    icono: 'assignment_turned_in'
                },
                {
                    titulo: 'Total de cuotas',
                    valor: r.totalCuotas,
                    icono: 'calendar_month'
                },
                {
                    titulo: 'Cuotas pendientes',
                    valor: r.cuotasPendientes,
                    icono: 'schedule'
                },
                {
                    titulo: 'Total pagado',
                    valor: r.totalPagado,
                    icono: 'payments',
                    moneda: true
                },
                {
                    titulo: 'Saldo pendiente',
                    valor: r.saldoPendiente,
                    icono: 'account_balance_wallet',
                    moneda: true
                }
            ];
        }
    }

    generarGraficos(): void {

        const r = this.resumen!;

        if (this.esPropietario) {

            this.doughnutData = {
                labels: ['Alquilados', 'Disponibles'],
                datasets: [{
                    data: [
                        r.inmueblesAlquilados ?? 0,
                        r.inmueblesDisponibles ?? 0
                    ],
                    backgroundColor: [
                        '#20596A',
                        '#D6A344'
                    ],
                    borderWidth: 2,
                    borderColor: '#FFFFFF'
                }]
            };

        } else {

            this.doughnutData = {
                labels: ['Pendientes', 'Otras cuotas'],
                datasets: [{
                    data: [
                        r.cuotasPendientes,
                        Math.max(
                            0,
                            r.totalCuotas - r.cuotasPendientes
                        )
                    ],
                    backgroundColor: [
                        '#D6A344',
                        '#20596A'
                    ],
                    borderWidth: 2,
                    borderColor: '#FFFFFF'
                }]
            };
        }

        this.barData = {
            labels: this.esPropietario
                ? ['Cobrado', 'Por cobrar']
                : ['Pagado', 'Pendiente'],
            datasets: [{
                data: [
                    r.totalPagado,
                    r.saldoPendiente
                ],
                backgroundColor: [
                    '#20596A',
                    '#D6A344'
                ],
                borderRadius: 8,
                maxBarThickness: 90
            }]
        };
    }

    generarAccesos(): void {

        this.accesos = [];

        if (this.esPropietario) {

            this.accesos.push({
                titulo: 'Mis inmuebles',
                descripcion: 'Consulta tus propiedades',
                icono: 'apartment',
                ruta: '/misInmuebles'
            });

        }

        this.accesos.push(
            {
                titulo: 'Mis contratos',
                descripcion: 'Revisa tus contratos de alquiler',
                icono: 'description',
                ruta: '/misContratos'
            },
            {
                titulo: 'Mis cuotas',
                descripcion: 'Consulta las cuotas de alquiler',
                icono: 'calendar_month',
                ruta: '/misCuotas'
            },
            {
                titulo: 'Mis pagos',
                descripcion: 'Revisa el historial de pagos',
                icono: 'payments',
                ruta: '/misPagos'
            },
            {
                titulo: 'Mis datos',
                descripcion: 'Consulta tu información personal',
                icono: 'person',
                ruta: '/misDatos'
            }
        );
    }
}