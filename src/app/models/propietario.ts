import { Ubigeo } from './ubigeo';

export interface Propietario {

    idPropietario?: number;
    nombres: string;
    apellidos: string;
    dni: string;
    telefono: string;
    correo: string;
    direccion: string;
    ubigeo: Ubigeo;
    estado: string;

}

export interface PropietarioRegistro {

    nombres: string;
    apellidos: string;
    dni: string;
    telefono: string;
    correo: string;
    direccion: string;
    idUbigeo: number;
    estado: string;
    login: string;
    password: string;

}