import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Opcion } from '../models/opcion';
import { AppSettings } from '../app.settings';

@Injectable({
  providedIn: 'root',
})
export class OpcionService {

  constructor(private http: HttpClient) {}

  registrarOpcion(obj: Opcion): Observable<any> {
    return this.http.post<any>(AppSettings.API_ENDPOINT + '/opcion', obj);
  }

  listaActivas(): Observable<Opcion[]> {
    return this.http.get<Opcion[]>(AppSettings.API_ENDPOINT + '/opcion/activas');
  }
}
