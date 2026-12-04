import { Contrato } from './contrato';

export interface Cuota {
    idCuota: number;
    contrato: Contrato;
    periodo: string;
    fechaVencimiento: string;
    monto: number;
    estado: string;
}