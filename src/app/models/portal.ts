export interface PortalInmueble {
    idInmueble: number;
    tipoInmueble: string;
    direccion: string;
    descripcion: string;
    area: number;
    habitaciones: number;
    precio: number;
    estado: string;
    departamento: string;
    provincia: string;
    distrito: string;
}

export interface PortalContrato {
    idContrato: number;
    inmueble: string;
    propietario: string;
    inquilino: string;
    fechaInicio: string;
    fechafinal: string;
    monto: number;
    estado: string;
}

export interface PortalCuota {
    idCuota: number;
    idContrato: number;
    inmueble: string;
    periodo: string;
    fechaVencimiento: string;
    monto: number;
    montoPagado: number;
    saldo: number;
    estado: string;
}

export interface PortalPago {
    idPago: number;
    idCuota: number;
    idContrato: number;
    inmueble: string;
    periodo: string;
    fechaPago: string;
    monto: number;
    metodoPago: string;
    estado: string;
}

export interface PortalDatos {
    nombres: string;
    apellidos: string;
    dni: string;
    telefono: string;
    correo: string;
    direccion: string;
    estado: string;
    departamento: string;
    provincia: string;
    distrito: string;
    login: string;
    rol: string;
}

export interface PortalResumen {
    rol: string;
    nombres: string;
    apellidos: string;
    totalContratos: number;
    contratosVigentes: number;
    totalCuotas: number;
    cuotasPendientes: number;
    totalPagos: number;
    totalPagado: number;
    saldoPendiente: number;
    totalInmuebles?: number;
    inmueblesAlquilados?: number;
    inmueblesDisponibles?: number;
}