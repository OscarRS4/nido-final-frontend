import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { AppSettings } from '../app.settings';
import {
    Propietario,
    PropietarioRegistro
} from '../models/propietario';
import { PersonaActualiza } from '../models/persona-actualiza';

@Injectable({
    providedIn: 'root'
})
export class PropietarioService {

    private url = AppSettings.API_ENDPOINT + '/propietario';

    constructor(private http: HttpClient) {}

    registrarPropietario(
        obj: PropietarioRegistro
    ): Observable<any> {

        return this.http.post<any>(this.url, obj);

    }

    listaPropietario(): Observable<Propietario[]> {

        return this.http.get<Propietario[]>(this.url);

    }

    consultaDinamica(
        nombre: string,
        dni: string,
        estado: string
    ): Observable<Propietario[]> {

        const params = new HttpParams()
            .set('nombre', nombre)
            .set('dni', dni)
            .set('estado', estado);

        return this.http.get<Propietario[]>(
            this.url + '/consultaDinamica',
            { params }
        );

    }
    actualizarPropietario(
    id: number,
    obj: PersonaActualiza
): Observable<any> {

    return this.http.put<any>(
        AppSettings.API_ENDPOINT + '/propietario/' + id,
        obj
    );
}

cambiarEstado(
    id: number,
    estado: string
): Observable<any> {

    return this.http.patch<any>(
        AppSettings.API_ENDPOINT + '/propietario/' + id + '/estado',
        { estado }
    );
}

}