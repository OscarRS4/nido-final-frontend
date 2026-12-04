import { Propietario } from './propietario';
import { TipoInmueble } from './tipo-inmueble';
import { Ubigeo } from './ubigeo';

export interface Inmueble {

    idInmueble?: number;
    propietario: Propietario;
    idTipoInmueble: TipoInmueble;
    ubigeo: Ubigeo;
    direccion: string;
    descripcion: string | null;
    area: number | null;
    habitaciones: number;
    precio: number;
    estado: string;

}

export interface InmuebleRegistro {

    idPropietario: number;
    idTipoInmueble: number;
    idUbigeo: number;
    direccion: string;
    descripcion: string | null;
    area: number | null;
    habitaciones: number;
    precio: number;

}