import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Ubigeo } from '../models/ubigeo';
import { AppSettings } from '../app.settings';

@Injectable({
    providedIn: 'root',
})
export class UbigeoService {

    constructor(private http: HttpClient) {}

    listaDepartamento(): Observable<string[]> {
        return this.http.get<string[]>(
            AppSettings.API_ENDPOINT + '/ubigeo/listaDepartamento'
        );
    }

    listaProvincia(objDep: string): Observable<string[]> {
        return this.http.get<string[]>(
            AppSettings.API_ENDPOINT + '/ubigeo/listaProvincia/'
            + encodeURIComponent(objDep)
        );
    }

    listaDistrito(objDep: string, objPro: string): Observable<Ubigeo[]> {
        return this.http.get<Ubigeo[]>(
            AppSettings.API_ENDPOINT + '/ubigeo/listaDistrito/'
            + encodeURIComponent(objDep) + '/'
            + encodeURIComponent(objPro)
        );
    }
}