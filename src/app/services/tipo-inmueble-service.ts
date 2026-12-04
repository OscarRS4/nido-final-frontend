import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { TipoInmueble, TipoInmuebleActualiza } from '../models/tipo-inmueble';
import { AppSettings } from '../app.settings';

@Injectable({
    providedIn: 'root',
})
export class TipoInmuebleService {

    private url = AppSettings.API_ENDPOINT + '/tipoInmueble';

    constructor(private http: HttpClient) {}

    registrarTipoInmueble(obj: TipoInmueble): Observable<any> {

        return this.http.post<any>(this.url, obj);

    }

    listaTipoInmueble(): Observable<TipoInmueble[]> {

        return this.http.get<TipoInmueble[]>(this.url);

    }

    listaActivos(): Observable<TipoInmueble[]> {

        return this.http.get<TipoInmueble[]>(
            this.url + '/listaActivos'
        );

    }

    consultaDinamica(
        nombre: string,
        estado: string
    ): Observable<TipoInmueble[]> {

        const params = new HttpParams()
            .set('nombre', nombre)
            .set('estado', estado);

        return this.http.get<TipoInmueble[]>(
            this.url + '/consultaDinamica',
            { params }
        );

    }
    actualizarTipoInmueble(
    id: number,
    obj: TipoInmuebleActualiza): Observable<any> {

    return this.http.put<any>(
        AppSettings.API_ENDPOINT + '/tipoInmueble/' + id,
        obj
    );

}

}