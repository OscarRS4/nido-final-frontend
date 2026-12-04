import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppSettings } from '../app.settings';
import { Dashboard } from '../models/dashboard';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {

  constructor(private http: HttpClient) {}

  obtenerResumen(): Observable<Dashboard> {

    console.log('DashboardService >>> obtenerResumen()');

    return this.http.get<Dashboard>(
      AppSettings.API_ENDPOINT + '/dashboard/resumen'
    );

  }

}