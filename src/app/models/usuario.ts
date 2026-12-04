export interface UsuarioRegistro {

    nombre: string;
    apellido: string;
    dni: string;
    login: string;
    password: string;
    correo: string;
    estado: string;
    idRol: number;
}

export interface UsuarioPerfil {

    idUsuario?: number;
    nombre?: string;
    apellido?: string;
    nombreCompleto?: string;
    dni?: string;
    login?: string;
    correo?: string;
    estado?: string;
    fechaRegistro?: string;
    roles: string[];
}
export interface UsuarioActualiza {

    nombre: string;
    apellido: string;
    dni: string;
    correo: string;
    password?: string;
}

export interface UsuarioDetalle {

    idUsuario: number;
    nombre: string;
    apellido: string;
    dni: string;
    login: string;
    correo: string;
    estado: string;
}