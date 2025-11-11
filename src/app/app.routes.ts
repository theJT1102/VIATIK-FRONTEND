import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login';
import { RegisterComponent } from './auth/register/register';
import { HomeComponent } from './home/home';
import { PlanillaComponent } from './planilla/planilla';
import { GastoComponent } from './gasto/gasto';
import { PerfilesComponent } from './perfil/perfil'; // ajusta la ruta real
import { AuthGuard } from './auth/auth-guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'home', component: HomeComponent, canActivate: [AuthGuard] },

  // Planillas / gastos
  { path: 'planillas/crear', component: PlanillaComponent, canActivate: [AuthGuard], data: { roles: ['RENDIDOR','ADMINISTRADOR'] } },
  { path: 'planillas/:idPlanilla/gasto/crear', component: GastoComponent, canActivate: [AuthGuard], data: { roles: ['RENDIDOR','ADMINISTRADOR'] } },

  // Rutas admin (solo ADMINISTRADOR)
  { path: 'admin/perfiles', component: PerfilesComponent, canActivate: [AuthGuard], data: { roles: ['ADMINISTRADOR'] } },
  // agrega aquí otras rutas /admin/* si las hay
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' }
];