import { Component, inject, OnInit, signal } from '@angular/core';
import { TarifaService } from '../../../services/tarifaService';
import { Tarifa } from '../../../models/tarifa';
import {DatePipe, DecimalPipe} from '@angular/common';
import { LucidePenLine, LucideTrash } from '@lucide/angular';
import { ConfirmModal } from '../../../components/confirm-modal/confirm-modal';
import { HttpErrorResponse } from '@angular/common/http';
import { EditarTarifaModal } from '../../../components/editar-tarifa-modal/editar-tarifa-modal';
import {RegistroTarifa} from '../../../components/registro-tarifa/registro-tarifa';

@Component({
  imports: [DatePipe, LucidePenLine, LucideTrash, ConfirmModal, EditarTarifaModal, RegistroTarifa, DecimalPipe],
  selector: 'app-tarifa-admin',
  styleUrl: './tarifa-admin.css',
  templateUrl: './tarifa-admin.html',
})

export class TarifaAdmin implements OnInit {

  private tarifaService = inject(TarifaService);

  tarifas = signal<Tarifa[]>([]);
  cargando = signal<boolean>(false);
  error = signal<string>('');

  tarifaACrear = signal<boolean>(false);
  tarifaAEditar = signal<Tarifa | null>(null);
  tarifaAEliminar = signal<Tarifa | null>(null);
  eliminando = signal<boolean>(false);

  ngOnInit() {
    this.cargarTarifas()
  }

  // Cargar todas las tarifas
  cargarTarifas() {

    this.cargando.set(true)
    this.error.set('')

    this.tarifaService.getTarifasTotal().subscribe({
      next: (data) => {
        this.tarifas.set(data)
        this.cargando.set(false)
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(err.error?.detail || 'Error al cargar las tarifas')
        this.cargando.set(false)
      }
    })
  }

  // Abrir modal de crear una tarifa
  abrirModalCrear() {
    this.tarifaACrear.set(true)
  }

  // Cerrar modal de crear una tarifa
  cerrarModalCrear() {
    this.tarifaACrear.set(false)
  }

  // Volver a cargar las tarifas
  onTarifaCreada() {
    this.cargarTarifas()
  }

  // Abrir modal de eliminar una tarifa por clase tarifa
  abrirModalEliminar(tarifa: Tarifa) {
    this.tarifaAEliminar.set(tarifa)
  }

  // Cancelar eliminar tarifa
  cancelarEliminar() {
    this.tarifaAEliminar.set(null)
  }

  // Confirmar eliminar tarifa
  confirmarEliminar() {

    const tarifa = this.tarifaAEliminar()
    if (!tarifa) return

    this.eliminando.set(true);
    // Llamar al servicio para eliminar una tarifa por id
    this.tarifaService.eliminarTarifa(tarifa.id).subscribe({
      next: () => {
        this.eliminando.set(false)
        this.tarifaAEliminar.set(null)
        this.cargarTarifas()
      },
      error: (err: HttpErrorResponse) => {
        this.eliminando.set(false)
        this.error.set(err.error?.detail || 'Error al eliminar la tarifa')
        this.tarifaAEliminar.set(null)
      }
    })
  }

  // Comprobar una tarifa vigente por clase tarifa
  esVigente(tarifa: Tarifa) {

    const fechaActual = new Date()
    const fechaTarifa = new Date(tarifa.fecha);

    if (fechaTarifa > fechaActual) return false;

    const tarifasValidas = this.tarifas().filter(t => new Date(t.fecha) <= fechaActual);
    // Obtener la tarifa con fecha mas reciente
    const masReciente = tarifasValidas.reduce((max, t) =>
        new Date(t.fecha) > new Date(max.fecha) ? t : max, tarifasValidas[0]);

    return masReciente?.id === tarifa.id;
  }

  // Abrir modal de editar tarifa por clase tarifa
  abrirModalEditar(tarifa: Tarifa) {
    this.tarifaAEditar.set(tarifa);
  }

  // Cerrar modal de editar tarifa
  cerrarModalEditar() {
    this.tarifaAEditar.set(null);
  }

  // Al actualizar una tarifa volver a cargar todas
  onTarifaActualizada() {
    this.cargarTarifas();
  }
}
