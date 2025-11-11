import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { importProvidersFrom } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { App } from './app/app'; // ruta según tu estructura
import { routes } from './app/app.routes'; // si tienes rutas

bootstrapApplication(App, {
  providers: [
    provideHttpClient(),
    provideRouter(routes || []),
    importProvidersFrom(ReactiveFormsModule)
  ]
}).catch(err => console.error(err));
