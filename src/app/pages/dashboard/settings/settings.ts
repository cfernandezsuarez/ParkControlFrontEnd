import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { LucideEye, LucideEyeOff } from '@lucide/angular';
import { AuthService } from '../../../services/authService';
import { UsuarioService } from '../../../services/usuarioService';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule, LucideEye, LucideEyeOff],
  templateUrl: './settings.html',
  styleUrl: './settings.css'
})
export class Settings implements OnInit {

  protected auth = inject(AuthService);
  private usuarioService = inject(UsuarioService);

  nombre: string = '';
  guardandoNombre = signal<boolean>(false);
  errorNombre = signal<string | null>(null);
  exitoNombre = signal<string | null>(null);

  nuevaPassword: string = '';
  confirmarPassword: string = '';
  mostrarPassword = signal<boolean>(false);
  mostrarConfirmar = signal<boolean>(false);

  guardandoPassword = signal<boolean>(false);
  errorPassword = signal<string | null>(null);
  exitoPassword = signal<string | null>(null);

  ngOnInit() {
    this.nombre = this.auth.usuario()?.nombre ?? '';
  }

  actualizarNombre() {
    this.errorNombre.set(null)
    this.exitoNombre.set(null)

    const nombreLimpio = this.nombre.trim()
    if (nombreLimpio.length < 2) {
      this.errorNombre.set('El nombre debe tener al menos 2 caracteres.')
      return;
    }

    this.guardandoNombre.set(true)

    this.usuarioService.actualizarPerfil({ nombre: nombreLimpio }).subscribe({
      next: (res) => {
        this.auth.actualizarToken(res.token)
        this.guardandoNombre.set(false)
        this.exitoNombre.set('Nombre actualizado correctamente.')
      },
      error: (err: HttpErrorResponse) => {
        this.guardandoNombre.set(false)
        this.errorNombre.set(err.error?.detail)
      }
    })
  }

  actualizarPassword() {

    this.errorPassword.set(null)
    this.exitoPassword.set(null)

    if (!this.nuevaPassword || !this.confirmarPassword) {
      this.errorPassword.set('Debes completar ambos campos de contraseña.')
      return;
    }

    if (this.nuevaPassword.length < 6) {
      this.errorPassword.set('La contraseña debe tener al menos 6 caracteres.')
      return;
    }

    if (this.nuevaPassword !== this.confirmarPassword) {
      this.errorPassword.set('Las contraseñas no coinciden.')
      return;
    }

    this.guardandoPassword.set(true);

    this.usuarioService.actualizarPerfil({ password: this.nuevaPassword }).subscribe({
      next: (res) => {
        this.auth.actualizarToken(res.token)
        this.guardandoPassword.set(false)
        this.nuevaPassword = ''
        this.confirmarPassword = ''
        this.exitoPassword.set('Contraseña actualizada correctamente.')
      },
      error: (err: HttpErrorResponse) => {
        this.guardandoPassword.set(false)
        this.errorPassword.set(err.error?.detail)
      }
    })
  }
}
