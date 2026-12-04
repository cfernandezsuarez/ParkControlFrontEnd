import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { TicketService } from '../../../services/ticketService';
import { TicketDTO } from '../../../models/dto/ticketDto';
import { EstadoTicket } from '../../../models/enums';
import {FormsModule} from '@angular/forms';
import {LucidePenLine, LucideTrash} from '@lucide/angular';
import {EditarTicketModal} from '../../../components/editar-ticket-modal/editar-ticket-modal';
import {ConfirmModal} from '../../../components/confirm-modal/confirm-modal';

@Component({
  selector: 'app-tickets',
  standalone: true,
  imports: [DatePipe, FormsModule, LucidePenLine, LucideTrash, EditarTicketModal, ConfirmModal],
  templateUrl: './tickets.html',
  styleUrl: './tickets.css'
})
export class Tickets implements OnInit {

  private ticketService = inject(TicketService);
  protected readonly EstadoTicket = EstadoTicket;

  tickets = signal<TicketDTO[]>([]);
  totalElements = signal<number>(0);
  totalPages = signal<number>(0);
  page = signal<number>(0);
  size = 4;

  cargando = signal<boolean>(false);
  error = signal<string | null>(null);
  exito = signal<string | undefined>(undefined);

  filtroEstado = signal<EstadoTicket | null>(null);
  filtroPrecioMin = signal<number | null>(null);
  filtroPrecioMax = signal<number | null>(null);
  filtroMatricula = signal<string>('');

  ticketAEditar = signal<TicketDTO | null>(null);
  ticketAEliminar = signal<TicketDTO | null>(null);

  ngOnInit() {
    this.cargarTickets();
  }

  // Cargar los tickets
  cargarTickets() {
    this.cargando.set(true);
    this.error.set(null);

    // Obtener los filtros
    const filtros = {
      estado: this.filtroEstado() || undefined,
      matricula: this.filtroMatricula() || undefined,
      precioMin: this.filtroPrecioMin() || undefined,
      precioMax: this.filtroPrecioMax() || undefined
    }

    // Obtener los tickets enviando la pagina, numero de tickets por pagina y sus filtros
    this.ticketService.getTickets(this.page(), this.size, filtros).subscribe({
      next: (p) => {
        this.tickets.set(p.content)
        this.totalElements.set(p.totalElements)
        this.totalPages.set(p.totalPages)
        this.cargando.set(false)
      },
      error: (err) => {
        this.error.set(err.message)
        this.cargando.set(false)
      }
    })
  }

  // Aplicar filtros
  aplicarFiltros() {
    this.page.set(0)
    this.cargarTickets()
  }

  // Limpiar todos los filtros
  limpiarFiltros() {
    this.filtroEstado.set(null)
    this.filtroMatricula.set('')
    this.filtroPrecioMin.set(null)
    this.filtroPrecioMax.set(null)
    this.page.set(0)
    this.cargarTickets()
  }

  // Ir a la pagina anterior
  anteriorPagina() {
    if (this.page() > 0) {
      this.page.set(this.page() - 1)
      this.exito.set(undefined)
      this.cargarTickets()
    }
  }

  // Ir a la pagina siguiente
  siguientePagina() {
    if (this.page() < this.totalPages() - 1) {
      this.page.set(this.page() + 1)
      this.exito.set(undefined)
      this.cargarTickets()
    }
  }

  // Abir modal de edicion de ticket
  abrirModalEditar(ticket: TicketDTO) {
    this.ticketAEditar.set(ticket)
  }

  // Cerrar modal de edicion de ticket
  cerrarModalEditar() {
    this.ticketAEditar.set(null)
  }

  // Traer el mensaje de exito
  onExitoEmitter(mensaje: string | undefined) {
    this.exito.set(mensaje)
  }

  // Al actualizar ticket, recargar todos
  onTicketActualizado() {
    this.cargarTickets()
  }

  // Abrir modal de eliminar ticket
  abrirModalEliminar(ticket: TicketDTO) {
    this.ticketAEliminar.set(ticket)
  }

  // Cerrar modal de eliminar ticket
  cerrarModalEliminar() {
    this.ticketAEliminar.set(null)
  }

  // Confirmar eliminar ticket
  confirmarEliminar() {
    const ticket = this.ticketAEliminar()
    if (!ticket) return;

    this.ticketService.eliminarTicket(ticket.id).subscribe({
      next: () => {
        this.ticketAEliminar.set(null)
        this.cargarTickets()
      },
      error: (err) => {
        this.error.set(err.error?.detail || 'Error al eliminar el ticket')
        this.ticketAEliminar.set(null)
      }
    })
  }
}
