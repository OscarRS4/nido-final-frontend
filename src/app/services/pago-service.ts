import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Pago, PagoRegistro } from '../models/pago';
import { AppSettings } from '../app.settings';

@Injectable({
  providedIn: 'root'
})
export class PagoService {

  private url = AppSettings.API_ENDPOINT + '/pago';

  constructor(private http: HttpClient) {}

  registrarPago(obj: PagoRegistro): Observable<any> {
    return this.http.post(this.url, obj);
  }

  listaPago(): Observable<Pago[]> {
    return this.http.get<Pago[]>(this.url);
  }

  consultaDinamica(
    idContrato: number,
    metodo: string,
    estado: string
  ): Observable<Pago[]> {

    const params = new HttpParams()
      .set('idContrato', idContrato)
      .set('metodo', metodo)
      .set('estado', estado);

    return this.http.get<Pago[]>(
      this.url + '/consultaDinamica', { params }
    );
  }
  anularPago(id: number): Observable<{mensaje: string}> {

  return this.http.patch<{mensaje: string}>(
    `${this.url}/${id}/anular`, null
  );

}
}