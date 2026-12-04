import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login.component';
import { IndexComponent } from './index/index.component';
import { RegistroUsuario } from './components/registro-usuario/registro-usuario';
import { permisosGuard } from './security/permisos.guard';
import { ConsultaUsuario } from './components/consulta-usuario/consulta-usuario';
import { RegistroPropietario } from './components/registro-propietario/registro-propietario';
import { ConsultaPropietario } from './components/consulta-propietario/consulta-propietario';
import { RegistroInquilino } from './components/registro-inquilino/registro-inquilino';
import { ConsultaInquilino } from './components/consulta-inquilino/consulta-inquilino';
import { RegistroTipoInmueble } from './components/registro-tipo-inmueble/registro-tipo-inmueble';
import { ConsultaTipoInmueble } from './components/consulta-tipo-inmueble/consulta-tipo-inmueble';
import { RegistroInmueble } from './components/registro-inmueble/registro-inmueble';
import { ConsultaInmueble } from './components/consulta-inmueble/consulta-inmueble';
import { RegistroContrato } from './components/registro-contrato/registro-contrato';
import { ConsultaContrato } from './components/consulta-contrato/consulta-contrato';
import { ConsultaCuota } from './components/consulta-cuota/consulta-cuota';
import { RegistroPago } from './components/registro-pago/registro-pago';
import { ConsultaPago } from './components/consulta-pago/consulta-pago';
import { ReportePropietario } from './components/reporte-propietario/reporte-propietario';
import { ReporteInquilino } from './components/reporte-inquilino/reporte-inquilino';
import { ReporteInmueble } from './components/reporte-inmueble/reporte-inmueble';
import { ReporteCuota } from './components/reporte-cuota/reporte-cuota';
import { ReportePago } from './components/reporte-pago/reporte-pago';
import { ReporteContrato } from './components/reporte-contrato/reporte-contrato';
import { MisInmuebles } from './components/mis-inmuebles/mis-inmuebles';
import { MisContratos } from './components/mis-contratos/mis-contratos';
import { MisCuotas } from './components/mis-cuotas/mis-cuotas';
import { MisPagos } from './components/mis-pagos/mis-pagos';
import { MisDatos } from './components/mis-datos/mis-datos';
import { DashboardPortal } from './components/dashboard-portal/dashboard-portal';
import { RiesgoMorosidad } from './components/riesgo-morosidad/riesgo-morosidad';


export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    
    { path: 'login', component: LoginComponent },
    { path: 'index', component: IndexComponent, canActivate: [permisosGuard]  },
    { path: 'registraUsuario', component: RegistroUsuario,  canActivate: [permisosGuard] },
    { path: 'consultaUsuario', component: ConsultaUsuario,  canActivate: [permisosGuard] },
    { path: 'registraPropietario', component: RegistroPropietario, canActivate: [permisosGuard]},
    { path: 'consultaPropietario', component: ConsultaPropietario, canActivate: [permisosGuard]},
    { path: 'registraInquilino', component: RegistroInquilino, canActivate: [permisosGuard]},
    { path: 'consultaInquilino', component: ConsultaInquilino, canActivate: [permisosGuard]},
    { path: 'registraTipoInmueble', component: RegistroTipoInmueble, canActivate: [permisosGuard]},
    { path: 'consultaTipoInmueble', component: ConsultaTipoInmueble, canActivate: [permisosGuard]},
    { path: 'registraInmueble', component: RegistroInmueble, canActivate: [permisosGuard]},
    { path: 'consultaInmueble', component: ConsultaInmueble, canActivate: [permisosGuard]},
    { path: 'registraContrato', component: RegistroContrato, canActivate: [permisosGuard]},
    { path: 'consultaContrato', component: ConsultaContrato, canActivate: [permisosGuard]},
    { path: 'consultaCuota', component: ConsultaCuota, canActivate: [permisosGuard]},
    { path: 'registraPago', component: RegistroPago, canActivate: [permisosGuard]},
    { path: 'consultaPago', component: ConsultaPago, canActivate: [permisosGuard]},
    { path: 'reportePropietario',component: ReportePropietario,canActivate: [permisosGuard]},
    { path: 'reporteInquilino', component: ReporteInquilino, canActivate: [permisosGuard]},
    { path: 'reporteInmueble', component: ReporteInmueble, canActivate: [permisosGuard]},
    { path: 'reporteContrato', component: ReporteContrato, canActivate: [permisosGuard]},
    { path: 'reporteCuota', component: ReporteCuota, canActivate: [permisosGuard]},
    { path: 'reportePago', component: ReportePago, canActivate: [permisosGuard]},
    { path: 'misInmuebles', component: MisInmuebles, canActivate: [permisosGuard]},
    { path: 'misContratos', component: MisContratos, canActivate: [permisosGuard]},
    { path: 'misCuotas', component: MisCuotas, canActivate: [permisosGuard]},
    { path: 'misPagos', component: MisPagos, canActivate: [permisosGuard]},
    { path: 'misDatos', component: MisDatos, canActivate: [permisosGuard]},
    { path: 'dashboardPortal', component: DashboardPortal, canActivate: [permisosGuard]},
    { path: 'riesgoMorosidad', component: RiesgoMorosidad, canActivate: [permisosGuard]},
];
