import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Cuota } from '../models/cuota';
import { AppSettings } from '../app.settings';

@Injectable({
  providedIn: 'root'
})
export class CuotaService {

  private url = AppSettings.API_ENDPOINT + '/cuota';

  constructor(private http: HttpClient) {}

  listaCuota(): Observable<Cuota[]> {
    return this.http.get<Cuota[]>(this.url);
  }

  consultaDinamica(
    idContrato: number,
    periodo: string,
    estado: string
  ): Observable<Cuota[]> {

    const params = new HttpParams()
      .set('idContrato', idContrato)
      .set('periodo', periodo)
      .set('estado', estado);

    return this.http.get<Cuota[]>(
      this.url + '/consultaDinamica', { params }
    );
  }

  saldoPendiente(idCuota: number): Observable<{saldo: number}> {

    return this.http.get<{saldo: number}>(
      this.url + '/saldo/' + idCuota
    );
  }
}