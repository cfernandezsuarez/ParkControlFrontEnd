import { Component, EventEmitter, inject, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { TarifaService } from '../../services/tarifaService';
import {CrearNuevaTarifaDTO} from '../../models/dto/tarifaDto';

@Component({
  selector: 'app-registro-tarifa',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './registro-tarifa.html',
  styleUrl: './registro-tarifa.css'
})
export class RegistroTarifa {

  private tarifaService = inject(TarifaService);

  @Output() cerrar = new EventEmitter<void>();
  @Output() tarifaCreada = new EventEmitter<void>();

  nombre = '';
  topeMaximo: number | null = null;
  fecha = new Date().toISOString().slice(0, 16);
  minCortesia: number | null = null;
  precio: number | null = null;

  creando = signal<boolean>(false);
  error = signal<string | null>(null);

  crear() {
    if (!this.nombre || !this.topeMaximo || !this.fecha || !this.precio) {
      this.error.set('Todos los campos son obligatorios')
      return;
    }

    this.minCortesia = !this.minCortesia ? 0 : this.minCortesia

    this.creando.set(true)
    this.error.set(null)

    const request: CrearNuevaTarifaDTO = {
      nombre: this.nombre,
      topeMaximo: this.topeMaximo,
      fecha: this.fecha,
      minCortesia: this.minCortesia,
      precio: this.precio
    }

    // Llamar al service para crear una nueva tarifa
    this.tarifaService.crearTarifa(request).subscribe({
      next: () => {
        this.creando.set(false)
        this.tarifaCreada.emit()
        this.cerrar.emit()
      },
      error: (err: HttpErrorResponse) => {
        this.creando.set(false)
        this.error.set(err.error?.detail || 'Error al crear la tarifa')
      }
    })
  }
}
