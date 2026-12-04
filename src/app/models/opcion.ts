export interface Opcion {

    idOpcion?: number;
    nombre: string;
    ruta: string;
    tipo: number;      // 1 = Registro, 2 = Consulta, 3 = CRUD, 4 = Transacción
    estado: string;    // "1" = Activo, "0" = Inactivo
}

/** Tipos de opción: el menú (menu.component.ts) filtra por estos valores. */
export const TIPOS_OPCION = [
    { id: 1, nombre: 'Registro' },
    { id: 2, nombre: 'Consulta' },
    { id: 3, nombre: 'CRUD' },
    { id: 4, nombre: 'Transacción' },
];
