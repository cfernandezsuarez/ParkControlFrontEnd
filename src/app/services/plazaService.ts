import { Injectable, inject } from '@angular/core';
import {PlazasOcupacionDTO, PlazaDTO, CrearPlazaRequest, ActualizarPlazaRequest} from '../models/dto/plazasDto';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {Plazas} from '../models/plazas';
import { Page } from '../models/page';

@Injectable({
    providedIn: 'root'
})

export class PlazaService {

    private http = inject(HttpClient);

    private apiUrl = environment.apiUrl

    getPlazas(page: number = 0, size: number = 10): Observable<Page<Plazas>> {
      const params = new HttpParams()
        .set('page', page.toString())
        .set('size', size.toString())
      return this.http.get<Page<Plazas>>(`${this.apiUrl}/plazas/admin`, { params })
    }

    crearPlaza(datos: CrearPlazaRequest): Observable<void> {
      return this.http.post<void>(`${this.apiUrl}/plazas`, datos);
    }

    actualizarPlaza(id: number, datos: ActualizarPlazaRequest): Observable<string> {
      return this.http.patch(`${this.apiUrl}/plazas/${id}`, datos, { responseType: 'text' });
    }

    eliminarPlaza(id: number): Observable<string> {
      return this.http.delete(`${this.apiUrl}/plazas/${id}`, { responseType: 'text' });
    }

    getPlazasTotales(): Observable<number> {
      return this.http.get<number>(`${this.apiUrl}/plazas/total`)
    }

    getPlazasBloqueadas(): Observable<number> {
      return this.http.get<number>(`${this.apiUrl}/plazas/total/bloqueada`)
    }

    getPlazasTotalesPorPlanta(planta: number): Observable<number> {
      const params = new HttpParams().set('planta', planta)
      return this.http.get<number>(`${this.apiUrl}/plazas/total/planta`, {params})
    }

    getPlazasOcupacion(): Observable<PlazasOcupacionDTO> {
      return this.http.get<PlazasOcupacionDTO>(`${this.apiUrl}/plazas/ocupacion`)
    }

    getPlazasPorPlanta(planta: number): Observable<PlazaDTO[]> {
      return this.http.get<PlazaDTO[]>(`${this.apiUrl}/plazas/planta/${planta}`);
    }

    cambiarEstadoPlaza(id: number): Observable<string> {
      return this.http.patch<string>(
        `${this.apiUrl}/plazas/${id}/estado`,
        {},
        { responseType: 'text' },
      );
    }
}
