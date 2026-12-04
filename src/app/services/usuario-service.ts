import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { UsuarioRegistro } from '../models/usuario';
import { AppSettings } from '../app.settings';
import { HttpParams } from '@angular/common/http';
import { UsuarioConsulta } from '../models/usuario-consulta';
import {
    UsuarioActualiza,
    UsuarioDetalle
} from '../models/usuario';
@Injectable({
  providedIn: 'root',
})
export class UsuarioService {

  constructor(private http: HttpClient) {}

  registrarUsuario(obj: UsuarioRegistro): Observable<any> {
    return this.http.post<any>(AppSettings.API_ENDPOINT + '/usuario', obj);
  }
  consultaDinamica(
    nombre: string,
    dni: string,
    idRol: number,
    estado: string
    ): Observable<UsuarioConsulta[]> {

        const params = new HttpParams()
            .set('nombre', nombre)
            .set('dni', dni)
            .set('idRol', idRol)
          .set('estado', estado);

          return this.http.get<UsuarioConsulta[]>(
            AppSettings.API_ENDPOINT + '/usuario/consultaDinamica',
            { params }
          );
        }
  obtenerUsuario(id: number): Observable<UsuarioDetalle> {

    return this.http.get<UsuarioDetalle>(
        AppSettings.API_ENDPOINT + '/usuario/' + id
    );
}

actualizarUsuario(
    id: number,
    obj: UsuarioActualiza
): Observable<any> {

    return this.http.put<any>(
        AppSettings.API_ENDPOINT + '/usuario/' + id,
        obj
    );
}

cambiarEstado(
    id: number,
    estado: string
): Observable<any> {

    return this.http.patch<any>(
        AppSettings.API_ENDPOINT + '/usuario/' + id + '/estado',
        { estado }
    );
}
}
