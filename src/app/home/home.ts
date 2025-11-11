import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar'; // ajusta la ruta si es necesario
import { AuthService } from '../auth/auth';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, NavbarComponent],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class HomeComponent {
  year = new Date().getFullYear();
  user: any;
  resumen = {
    fondosPropios: 2,
    montoFondosPropios: 12500.50,
    gastosPropios: 18,
    montoGastosPropios: 4723.25,
    fondosTotales: 18,
    montoFondosTotales: 98000.00,
    gastosTotales: 234,
    montoGastosTotales: 67543.12,
    articulosResumen: [
      { id: 1, titulo: 'Laptops', qty: 3 },
      { id: 2, titulo: 'Uniformes', qty: 12 }
    ]
  };

  constructor(private auth: AuthService, public router: Router) {
    this.user = this.auth.currentUser ?? { nombre: 'Invitado', rolPrincipal: 'USUARIO' };
  }

  // Navegación pública usada por el template
  public crearFondo(): void {
    // ruta de ejemplo, ajústala a la real si es distinta
    this.router.navigate(['/fondos/crear']);
  }

  public crearPlanilla(): void {
    // navega a la página de creación de planilla
    this.router.navigate(['/planillas/crear']);
  }

  public verTodosFondos(): void {
    this.router.navigate(['/fondos']);
  }

  public verTodosGastos(): void {
    this.router.navigate(['/gastos']);
  }

  public irArticulos(): void {
    this.router.navigate(['/articulos']);
  }

  public logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}