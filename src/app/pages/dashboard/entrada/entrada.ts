import { Component, inject, OnInit, signal } from '@angular/core';
import { LucideCheck, LucideTicket } from '@lucide/angular';
import { TipoPlaza } from '../../../models/enums';
import { FormsModule } from '@angular/forms';
import { TicketService } from '../../../services/ticketService';
import { TicketEntradaRequest } from '../../../models/dto/ticketDto';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  imports: [LucideCheck, LucideTicket, FormsModule],
  selector: 'app-entrada',
  styleUrl: './entrada.css',
  templateUrl: './entrada.html',
})

export class Entrada implements OnInit {

  private ticketService = inject(TicketService);

  matricula = signal<string>('');
  tipoPlazaSeleccionada = signal<string>('');

  cargando = signal<boolean>(false);
  error = signal<string | null>(null);
  exito = signal<string | null>(null);

  ngOnInit() {}

  // Evaluar si se envia una matricula vacia
  registrarEntrada() {
    if (!this.matricula().trim()) {
      this.error.set('La matrícula es obligatoria');
      return;
    }

    const tipoPlaza: TipoPlaza = this.tipoPlazaSeleccionada() === 'NORMAL' ? TipoPlaza.NORMAL : this.tipoPlazaSeleccionada() === 'ELECTRICA' ? TipoPlaza.ELECTRICA : TipoPlaza.PMR;

    const request: TicketEntradaRequest = {
      matricula: this.matricula(),
      tipoPlaza
    }

    this.cargando.set(true)
    this.error.set(null)

    // Registrar una nueva entrada
    this.ticketService.registrarEntrada(request).subscribe({
      next: (mensaje) => {
        this.error.set(null)
        this.cargando.set(false)
        this.matricula.set('')
        this.exito.set(mensaje)
        this.tipoPlazaSeleccionada.set('')
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(null)
        this.exito.set(null)
        this.cargando.set(false)
        let parse = JSON.parse(err.error)
        this.error.set(parse.detail)
      }
    })
  }
}
