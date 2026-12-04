import { Inmueble } from './inmueble';
import { Inquilino } from './inquilino';

export interface Contrato {
    idContrato: number;
    inmueble: Inmueble;
    inquilino: Inquilino;
    fechaInicio: string;
    fechafinal: string;
    monto: number;
    estado: string;
}

export interface ContratoRegistro {
    idInmueble: number;
    idInquilino: number;
    fechaInicio: string;
    fechafinal: string;
    monto: number;
}