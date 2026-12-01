import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ActualizarPerfilRequest, LoginResponse } from '../models/dto/authDto';

@Injectable({
  providedIn: 'root'
})

export class UsuarioService {

  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  actualizarPerfil(datos: ActualizarPerfilRequest): Observable<LoginResponse> {
    return this.http.patch<LoginResponse>(`${this.apiUrl}/auth/perfil`, datos);
  }
}
