import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Contrato, ContratoRegistro } from '../models/contrato';
import { AppSettings } from '../app.settings';

@Injectable({
  providedIn: 'root'
})
export class ContratoService {

  private url = AppSettings.API_ENDPOINT + '/contrato';

  constructor(private http: HttpClient) {}

  registrarContrato(obj: ContratoRegistro): Observable<any> {
    return this.http.post(this.url, obj);
  }

  listaContrato(): Observable<Contrato[]> {
    return this.http.get<Contrato[]>(this.url);
  }

  consultaDinamica(
    idInmueble: number,
    idInquilino: number,
    estado: string
  ): Observable<Contrato[]> {

    const params = new HttpParams()
      .set('idInmueble', idInmueble)
      .set('idInquilino', idInquilino)
      .set('estado', estado);

    return this.http.get<Contrato[]>(
      this.url + '/consultaDinamica', { params }
    );
  }
  finalizarContrato(id: number): Observable<any> {
  return this.http.patch(
    `${this.url}/${id}/finalizar`, null
  );
}

rescindirContrato(id: number): Observable<any> {
  return this.http.patch(
    `${this.url}/${id}/rescindir`, null
  );
}
}