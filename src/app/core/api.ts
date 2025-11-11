import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

/* Modelillos mínimos (extiende según tu dominio) */
export interface AuthToken { token: string; rolPrincipal: string; idUsuario: number; nombreCompleto: string; }
export interface UsuarioRegistro { username: string; password: string; nombreCompleto: string; idRol: number; idEmpresa: number; }
export interface Rol { idRol: number; nombreRol: string; }
export interface Empresa { idEmpresa: number; nombre: string; }
export interface Perfil { id_perfil?: number; nombre: string; descripcion?: string; id_empresa: number; usuarios_asignados?: any; almacenes_asignados?: number[]; categorias_asignadas?: number[]; proyectos_asignados?: number[]; }

const API_BASE = 'http://localhost:8080/viatik-api/api';


@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  /* Auth */
  login(username: string, password: string): Observable<AuthToken> {
    return this.http.post<AuthToken>(`${API_BASE}/auth/login`, { username, password }).pipe(
      catchError(this.handleError)
    );
  }

  register(registro: UsuarioRegistro): Observable<void> {
    return this.http.post<void>(`${API_BASE}/auth/register`, registro).pipe(
      catchError(this.handleError)
    );
  }

  /* Catálogos */
  getRoles(): Observable<Rol[]> {
    return this.http.get<Rol[]>(`${API_BASE}/roles`).pipe(
      catchError(this.handleError)
    );
  }

  getEmpresas(): Observable<Empresa[]> {
    return this.http.get<Empresa[]>(`${API_BASE}/empresas`).pipe(
      catchError(this.handleError)
    );
  }

  /* Perfiles */
  getPerfiles(): Observable<Perfil[]> {
    return this.http.get<Perfil[]>(`${API_BASE}/admin/perfiles`).pipe(
      catchError(this.handleError)
    );
  }

  getPerfil(id: number): Observable<Perfil> {
    return this.http.get<Perfil>(`${API_BASE}/admin/perfiles/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  createPerfil(perfil: Perfil): Observable<Perfil> {
    return this.http.post<Perfil>(`${API_BASE}/admin/perfiles`, perfil).pipe(
      catchError(this.handleError)
    );
  }

  updatePerfil(id: number, perfil: Partial<Perfil>): Observable<Perfil> {
    return this.http.put<Perfil>(`${API_BASE}/admin/perfiles/${id}`, perfil).pipe(
      catchError(this.handleError)
    );
  }

  deletePerfil(id: number): Observable<void> {
    return this.http.delete<void>(`${API_BASE}/admin/perfiles/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  /* Fondos / Artículos (ejemplos) */
  getFondos(): Observable<any[]> {
    return this.http.get<any[]>(`${API_BASE}/fondos`).pipe(catchError(this.handleError));
  }

  getArticulos(): Observable<any[]> {
    return this.http.get<any[]>(`${API_BASE}/articulos`).pipe(catchError(this.handleError));
  }

  /* Utilidades */
  ping(): Observable<string> {
    return this.http.get(`${API_BASE}/ping`, { responseType: 'text' }).pipe(catchError(this.handleError));
  }

  private handleError(err: HttpErrorResponse) {
    // Normaliza errores para componentes: devuelve message o el objeto de error
    let message = 'Error en la comunicación con el servidor';
    if (err.error && typeof err.error === 'string') {
      message = err.error;
    } else if (err.error && err.error.message) {
      message = err.error.message;
    } else if (err.message) {
      message = err.message;
    }
    return throwError(() => ({ status: err.status, message, raw: err.error }));
  }
}