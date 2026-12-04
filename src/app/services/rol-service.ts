import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Rol, RolRegistro } from '../models/rol';
import { AppSettings } from '../app.settings';

@Injectable({
  providedIn: 'root',
})
export class RolService {

  constructor(private http: HttpClient) {}

  registrarRol(obj: RolRegistro): Observable<any> {
    return this.http.post<any>(
      AppSettings.API_ENDPOINT + '/rol', obj
    );
  }

  listaActivos(): Observable<Rol[]> {
    return this.http.get<Rol[]>(
      AppSettings.API_ENDPOINT + '/usuario/listaRoles'
    );
  }
}