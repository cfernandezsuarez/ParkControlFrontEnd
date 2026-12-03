import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/authService';
import { LucideShieldAlert, LucideArrowLeft, LucideLogIn } from '@lucide/angular';

@Component({
  selector: 'app-acceso-denegado',
  standalone: true,
  imports: [RouterLink, LucideShieldAlert, LucideArrowLeft, LucideLogIn],
  templateUrl: './acceso-denegado.html',
  styleUrl: './acceso-denegado.css'
})

export class AccesoDenegado {
  protected auth = inject(AuthService);
}
