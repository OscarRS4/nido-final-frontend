export interface Rol {

    idRol?: number;
    nombre: string;
    estado: string; // ACTIVO o INACTIVO
}

export interface RolRegistro {

    nombre: string;
    estado: string;
    idOpciones: number[];
}