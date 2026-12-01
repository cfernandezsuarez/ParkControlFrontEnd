import { Component, EventEmitter, Input, Output, inject, signal, OnChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { PlazaService } from '../../services/plazaService';
import { Plazas } from '../../models/plazas';
import { EstadoPlaza, TipoPlaza } from '../../models/enums';

@Component({
  selector: 'app-editar-plaza-modal',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './editar-plaza-modal.html',
  styleUrl: './editar-plaza-modal.css',
})
export class EditarPlazaModal implements OnChanges {

  private plazaService = inject(PlazaService);

  protected readonly tiposPlaza = Object.values(TipoPlaza);
  protected readonly estadosPlaza = Object.values(EstadoPlaza);

  @Input() plaza!: Plazas;
  @Output() cerrar = new EventEmitter<void>();
  @Output() plazaActualizada = new EventEmitter<void>();

  planta: number | null = null;
  tipo: TipoPlaza = TipoPlaza.NORMAL;
  estado: EstadoPlaza = EstadoPlaza.LIBRE;

  actualizando = signal<boolean>(false);
  error = signal<string | null>(null);

  ngOnChanges() {
    if (this.plaza) {
      this.planta = this.plaza.planta;
      this.tipo = this.plaza.tipo;
      this.estado = this.plaza.estado;
    }
  }

  guardar() {
    if (this.planta === null || !this.tipo || !this.estado) {
      this.error.set('Todos los campos son obligatorios');
      return;
    }

    this.actualizando.set(true);
    this.error.set(null);

    this.plazaService.actualizarPlaza(this.plaza.id, {
      planta: this.planta,
      tipo: this.tipo,
      estado: this.estado
    }).subscribe({
      next: () => {
        this.actualizando.set(false);
        this.plazaActualizada.emit();
        this.cerrar.emit();
      },
      error: (err: HttpErrorResponse) => {
        this.actualizando.set(false);
        this.error.set(this.extraerMensajeError(err, 'Error al actualizar la plaza'));
      }
    });
  }

  private extraerMensajeError(err: HttpErrorResponse, fallback: string): string {
    if (typeof err.error === 'string') {
      try {
        const parsed = JSON.parse(err.error);
        return parsed.detail || parsed.message || fallback;
      } catch {
        return err.error || fallback;
      }
    }
    return err.error?.detail || err.error?.message || fallback;
  }
}
