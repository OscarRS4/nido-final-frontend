export interface TipoInmueble {

    idTipoInmueble?: number;
    nombre: string;
    descripcion: string;
    estado: string;

}
export interface TipoInmuebleActualiza {

    nombre: string;
    descripcion: string | null;

}