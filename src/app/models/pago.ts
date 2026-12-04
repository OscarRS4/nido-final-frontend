import { Cuota } from './cuota';

export interface Pago {
    idPago: number;
    cuota: Cuota;
    fechaPago: string;
    monto: number;
    metodoPago: string;
    estado: string;
}

export interface PagoRegistro {
    idCuota: number;
    monto: number;
    metodoPago: string;
}