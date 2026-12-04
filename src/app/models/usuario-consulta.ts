export interface UsuarioConsulta {

    idUsuario: number;
    nombreCompleto: string;
    dni: string;
    login: string;
    correo: string;
    idRol: number | null;
    rol: string | null;
    estado: string;
    fechaRegistro: string;

}