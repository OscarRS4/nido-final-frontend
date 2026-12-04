import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { AppSettings } from '../app.settings';
import {
    Inquilino,
    InquilinoRegistro
} from '../models/inquilino';
import { PersonaActualiza } from '../models/persona-actualiza';

@Injectable({
    providedIn: 'root'
})
export class InquilinoService {

    private url = AppSettings.API_ENDPOINT + '/inquilino';

    constructor(private http: HttpClient) {}

    registrarInquilino(
        obj: InquilinoRegistro
    ): Observable<any> {

        return this.http.post<any>(this.url, obj);

    }

    listaInquilino(): Observable<Inquilino[]> {

        return this.http.get<Inquilino[]>(this.url);

    }

    consultaDinamica(
        nombre: string,
        dni: string,
        estado: string
    ): Observable<Inquilino[]> {

        const params = new HttpParams()
            .set('nombre', nombre)
            .set('dni', dni)
            .set('estado', estado);

        return this.http.get<Inquilino[]>(
            this.url + '/consultaDinamica',
            { params }
        );

    }
    actualizarInquilino(
    id: number,
    obj: PersonaActualiza
): Observable<any> {

    return this.http.put<any>(
        AppSettings.API_ENDPOINT + '/inquilino/' + id,
        obj
    );
}

cambiarEstado(
    id: number,
    estado: string
): Observable<any> {

    return this.http.patch<any>(
        AppSettings.API_ENDPOINT + '/inquilino/' + id + '/estado',
        { estado }
    );
}

}