import {Component, signal, inject} from '@angular/core';
import {AuthService} from '../../services/authService';
import {RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';
import {LucideLogOut, LucideMenu, LucideSettings} from '@lucide/angular';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet, LucideLogOut, LucideMenu, LucideSettings],
  selector: 'app-dashboard',
  standalone: true,
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {

  menuAbierto = signal<boolean>(false);

  // Abrir o cerrar el menú segun estado
  toggleMenu() {
    this.menuAbierto.update(v => !v);
  }

  // Cerrar el menú
  cerrarMenu() {
    this.menuAbierto.set(false);
  }

  protected auth = inject(AuthService);
}
