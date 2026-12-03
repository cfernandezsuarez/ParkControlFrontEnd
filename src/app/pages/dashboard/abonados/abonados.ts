import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { AbonadoService } from '../../../services/abonadoService';
import { AbonadoDTO } from '../../../models/dto/abonadoDto';
import { RegistroAbonado } from '../../../components/registro-abonado/registro-abonado';
import { LucidePenLine, LucideTrash } from '@lucide/angular';
import { EditarAbonadoModal } from '../../../components/editar-abonado-modal/editar-abonado-modal';
import { ConfirmModal } from '../../../components/confirm-modal/confirm-modal';

@Component({
  selector: 'app-abonados',
  standalone: true,
  imports: [FormsModule, DatePipe, RegistroAbonado, LucidePenLine, LucideTrash, EditarAbonadoModal, ConfirmModal],
  templateUrl: './abonados.html',
  styleUrl: './abonados.css'
})
export class Abonados implements OnInit {

  private abonadoService = inject(AbonadoService);

  abonados = signal<AbonadoDTO[]>([]);
  totalElements = signal<number>(0);
  totalPages = signal<number>(0);
  page = signal<number>(0);
  size = 4;

  cargando = signal<boolean>(false);
  error = signal<string | null>(null);
  exito = signal<string | null>(null);

  mostrarModal = signal<boolean>(false);
  abonadoAEditar = signal<AbonadoDTO | null>(null);
  abonadoAEliminar = signal<AbonadoDTO | null>(null);

  ngOnInit() {
    this.cargarAbonados()
  }

  cargarAbonados() {
    this.cargando.set(true)
    this.error.set(null)

    // Obtener los abonados paginados
    this.abonadoService.getAbonados(this.page(), this.size).subscribe({
      next: (p) => {
        this.abonados.set(p.content)
        this.totalElements.set(p.totalElements)
        this.totalPages.set(p.totalPages)
        this.cargando.set(false)
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(err.error?.detail || 'Error al cargar los abonados')
        this.cargando.set(false)
      }
    })
  }

  // Ir a la pagina anterior de paginación
  anteriorPagina() {
    if (this.page() > 0) {
      this.page.set(this.page() - 1)
      this.cargarAbonados()
    }
  }

  // Ir a la pagina siguiente de paginación
  siguientePagina() {
    if (this.page() < this.totalPages() - 1) {
      this.page.set(this.page() + 1)
      this.cargarAbonados()
    }
  }

  // Abrir modal de crear abonados
  abrirModal() {
    this.mostrarModal.set(true);
    this.error.set(null)
    this.exito.set(null)
  }

  // Cerrar modal de crear abonados
  cerrarModal() {
    this.mostrarModal.set(false)
  }

  // Cuando un abonado se crea, se vuelve a recargar los abonados
  onAbonadoCreado() {
    this.exito.set('Abonado creado correctamente')
    this.cargarAbonados()
  }

  // Comprobar si el abonado esta vigente
  estaVigente(abonado: AbonadoDTO): boolean {
    return new Date(abonado.fechaFin) > new Date()
  }

  // Abrir modal de editar
  abrirModalEditar(abonado: AbonadoDTO) {
    this.abonadoAEditar.set(abonado)
  }

  // Cerrar modal de editar
  cerrarModalEditar() {
    this.abonadoAEditar.set(null)
  }

  // Actualizar los abonados cuando se edita un abonado
  onAbonadoActualizado() {
    this.exito.set('Abonado actualizado correctamente')
    this.cargarAbonados()
  }

  // Abrir modal eliminar
  abrirModalEliminar(abonado: AbonadoDTO) {
    this.abonadoAEliminar.set(abonado)
  }

  // Cerrar modal eliminar
  cerrarModalEliminar() {
    this.abonadoAEliminar.set(null)
  }

  // Confirmar eliminar
  confirmarEliminar() {

    const abonado = this.abonadoAEliminar()
    if (!abonado) return;

    // Mandar peticion de eliminar abonado por id
    this.abonadoService.eliminarAbonado(abonado.id).subscribe({
      next: () => {
        this.exito.set('Abonado eliminado correctamente')
        this.abonadoAEliminar.set(null)
        this.cargarAbonados()
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(err.error?.detail || 'Error al eliminar el abonado')
        this.abonadoAEliminar.set(null)
      }
    })
  }
}
