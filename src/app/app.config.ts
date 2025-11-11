import { ApplicationConfig, importProvidersFrom } from '@angular/core'; // <-- Importa importProvidersFrom
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';

// Importa el módulo completo en lugar de la función 'provide'
import { ReactiveFormsModule } from '@angular/forms'; 

// Importa tus rutas y servicios
import { routes } from './app.routes';
import { AuthService } from './auth/auth';
import { AuthGuard } from './auth/auth-guard';
import { AuthInterceptor } from './auth/auth-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    importProvidersFrom(ReactiveFormsModule),
    AuthService,    
    // 👇 SOLUCIÓN: Usar importProvidersFrom para cargar el módulo
    { 
      provide: HTTP_INTERCEPTORS, 
      useClass: AuthInterceptor, 
      multi: true 
    }
  ]
};