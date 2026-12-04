import { Component, EventEmitter, Input, Output, inject, signal, OnChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { TicketService } from '../../services/ticketService';
import {ActualizarTicketDTO, TicketDTO} from '../../models/dto/ticketDto';
import { EstadoTicket } from '../../models/enums';

@Component({
  selector: 'app-editar-ticket-modal',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './editar-ticket-modal.html',
  styleUrl: './editar-ticket-modal.css'
})

export class EditarTicketModal implements OnChanges {
  private ticketService = inject(TicketService);

  @Input() ticket!: TicketDTO;
  @Output() cerrar = new EventEmitter<void>();
  @Output() ticketActualizado = new EventEmitter<void>();
  @Output() exitoEmitter = new EventEmitter<string>();

  protected readonly EstadoTicket = EstadoTicket;

  minutosTotales = 0;
  estado: EstadoTicket = EstadoTicket.ABIERTO;
  importe = 0;
  descuento = 0;
  importeDescuento = 0;
  matricula = '';
  horaEntrada = '';
  horaSalida = '';

  actualizando = signal<boolean>(false);
  error = signal<string | null>(null);
  exito = signal<string | undefined>(undefined);

  ngOnChanges() {

    if (this.ticket) {
      this.minutosTotales = this.ticket.minutosTotales
      this.estado = this.ticket.estado
      this.importe = this.ticket.importe
      this.matricula = this.ticket.matricula
      this.horaEntrada = this.ticket.horaEntrada
      this.horaSalida = this.ticket.horaSalida ?? ''
    }
  }

  guardar() {
    this.actualizando.set(true);
    this.error.set(null);

    const request: ActualizarTicketDTO = {
      minutosTotales: this.minutosTotales,
      estado: this.estado,
      importe: this.importe,
      descuento: this.descuento,
      importeDescuento: this.importeDescuento,
      matricula: this.matricula,
      horaEntrada: this.horaEntrada,
      horaSalida: this.horaSalida || null
    }

    this.ticketService.actualizarTicket(this.ticket.id, request).subscribe({
      next: (d) => {
        this.actualizando.set(false)
        this.ticketActualizado.emit()
        this.exito.set(d)
        this.exitoEmitter.emit(this.exito())
        this.cerrar.emit()
      },
      error: (err: HttpErrorResponse) => {
        this.actualizando.set(false)
        this.error.set(err.error?.detail || 'Error al actualizar el ticket')
      }
    })
  }
}
