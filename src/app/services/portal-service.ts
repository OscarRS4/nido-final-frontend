import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { AppSettings } from '../app.settings';

import {
    PortalInmueble,
    PortalContrato,
    PortalCuota,
    PortalPago,
    PortalDatos,
    PortalResumen
} from '../models/portal';

@Injectable({
    providedIn: 'root'
})
export class PortalService {

    private url = AppSettings.API_ENDPOINT + '/portal';

    constructor(private http: HttpClient) {}

    resumen(): Observable<PortalResumen> {
        return this.http.get<PortalResumen>(
            this.url + '/resumen'
        );
    }

    misInmuebles(): Observable<PortalInmueble[]> {
        return this.http.get<PortalInmueble[]>(
            this.url + '/misInmuebles'
        );
    }

    misContratos(): Observable<PortalContrato[]> {
        return this.http.get<PortalContrato[]>(
            this.url + '/misContratos'
        );
    }

    misCuotas(): Observable<PortalCuota[]> {
        return this.http.get<PortalCuota[]>(
            this.url + '/misCuotas'
        );
    }

    misPagos(): Observable<PortalPago[]> {
        return this.http.get<PortalPago[]>(
            this.url + '/misPagos'
        );
    }

    misDatos(): Observable<PortalDatos> {
        return this.http.get<PortalDatos>(
            this.url + '/misDatos'
        );
    }
}