import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { LucidePenLine, LucideTrash } from '@lucide/angular';
import { ConfirmModal } from '../../../components/confirm-modal/confirm-modal';
import { EditarPlazaModal } from '../../../components/editar-plaza-modal/editar-plaza-modal';
import { RegistroPlaza } from '../../../components/registro-plaza/registro-plaza';
import { PlazaService } from '../../../services/plazaService';
import { Plazas } from '../../../models/plazas';
import { EstadoPlaza } from '../../../models/enums';

@Component({
  imports: [
    ConfirmModal,
    EditarPlazaModal,
    RegistroPlaza,
    LucidePenLine,
    LucideTrash
  ],
  selector: 'app-plazas-admin',
  styleUrl: './plazas-admin.css',
  templateUrl: './plazas-admin.html',
})

export class PlazasAdmin implements OnInit {

  private plazaService = inject(PlazaService);
  protected readonly EstadoPlaza = EstadoPlaza;

  plazas = signal<Plazas[]>([]);
  totalElements = signal<number>(0);
  totalPages = signal<number>(0);
  page = signal<number>(0);
  size = 6;

  cargando = signal<boolean>(false);
  error = signal<string | null>(null);
  exito = signal<string | null>(null);

  mostrarModal = signal<boolean>(false);
  plazaAEditar = signal<Plazas | null>(null);
  plazaAEliminar = signal<Plazas | null>(null);

  ngOnInit() {
    this.cargarPlazas()
  }

  cargarPlazas() {
    this.cargando.set(true)
    this.error.set(null)

    this.plazaService.getPlazas(this.page(), this.size).subscribe({
      next: (data) => {
        this.plazas.set(data.content)
        this.totalElements.set(data.totalElements)
        this.totalPages.set(data.totalPages)
        this.cargando.set(false)
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(err.error?.detail || 'Error al cargar las plazas')
        this.cargando.set(false)
      }
    });
  }

  anteriorPagina() {
    if (this.page() > 0) {
      this.page.set(this.page() - 1)
      this.cargarPlazas()
      this.error.set(null)
      this.exito.set(null)
    }
  }

  siguientePagina() {
    if (this.page() < this.totalPages() - 1) {
      this.page.set(this.page() + 1)
      this.cargarPlazas()
      this.error.set(null)
      this.exito.set(null)
    }
  }

  abrirModal() {
    this.mostrarModal.set(true)
    this.error.set(null)
    this.exito.set(null)
  }

  cerrarModal() {
    this.mostrarModal.set(false)
  }

  onPlazaCreada() {
    this.exito.set('Plaza creada correctamente')
    this.cargarPlazas()
  }

  abrirModalEditar(plaza: Plazas) {
    this.plazaAEditar.set(plaza)
    this.error.set(null)
    this.exito.set(null)
  }

  cerrarModalEditar() {
    this.plazaAEditar.set(null)
  }

  onPlazaActualizada() {
    this.exito.set('Plaza actualizada correctamente')
    this.cargarPlazas()
  }

  abrirModalEliminar(plaza: Plazas) {
    this.plazaAEliminar.set(plaza)
    this.error.set(null)
    this.exito.set(null)
  }

  cerrarModalEliminar() {
    this.plazaAEliminar.set(null)
  }

  confirmarEliminar() {
    const plaza = this.plazaAEliminar()
    if (!plaza) return

    this.plazaService.eliminarPlaza(plaza.id).subscribe({
      next: () => {
        this.exito.set('Plaza eliminada correctamente')
        this.plazaAEliminar.set(null)
        if (this.plazas().length === 1 && this.page() > 0) {
          this.page.set(this.page() - 1)
        }
        this.cargarPlazas()
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(err.error?.detail)
        this.plazaAEliminar.set(null)
      }
    });
  }
}
