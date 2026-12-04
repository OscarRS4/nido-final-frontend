import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Inmueble, InmuebleRegistro } from '../models/inmueble';
import { AppSettings } from '../app.settings';

@Injectable({
    providedIn: 'root',
})
export class InmuebleService {

    private url = AppSettings.API_ENDPOINT + '/inmueble';

    constructor(private http: HttpClient) {}

    registrarInmueble(obj: InmuebleRegistro): Observable<any> {

        return this.http.post<any>(this.url, obj);

    }

    listaInmueble(): Observable<Inmueble[]> {

        return this.http.get<Inmueble[]>(this.url);

    }

    listaDisponibles(): Observable<Inmueble[]> {

        return this.http.get<Inmueble[]>(
            this.url + '/listaDisponibles'
        );

    }

    consultaDinamica(
        idPropietario: number,
        idTipoInmueble: number,
        distrito: string,
        estado: string
    ): Observable<Inmueble[]> {

        const params = new HttpParams()
            .set('idPropietario', idPropietario)
            .set('idTipoInmueble', idTipoInmueble)
            .set('distrito', distrito)
            .set('estado', estado);

        return this.http.get<Inmueble[]>(
            this.url + '/consultaDinamica',
            { params }
        );

    }
    actualizarInmueble(
    id: number,
    obj: InmuebleRegistro
): Observable<any> {

    return this.http.put<any>(
        this.url + '/' + id,
        obj
    );

}

cambiarEstado(
    id: number,
    estado: string
): Observable<any> {

    return this.http.patch<any>(
        this.url + '/' + id + '/estado',
        { estado }
    );

}

}