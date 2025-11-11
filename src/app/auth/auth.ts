import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, map, Observable } from 'rxjs';
import { AuthToken } from '../core/models/auth-token.model';
import { UsuarioRegistro } from '../core/models/usuario-registro.model';

const API_BASE = 'http://localhost:8080/viatik-api/api/auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private storageKey = 'viatik_auth';
  private currentUserSubject = new BehaviorSubject<AuthToken | null>(this.loadFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {}

  login(username: string, password: string): Observable<AuthToken> {
    return this.http.post<AuthToken>(`${API_BASE}/login`, { username, password }).pipe(
      map(token => {
        this.saveToStorage(token);
        this.currentUserSubject.next(token);
        return token;
      })
    );
  }

  register(payload: UsuarioRegistro): Observable<string> {
  return this.http.post<string>(`${API_BASE}/register`, payload, { responseType: 'text' as 'json' });
}

  logout() {
    localStorage.removeItem(this.storageKey);
    this.currentUserSubject.next(null);
  }

  get token(): string | null {
    return this.currentUserSubject.value?.token ?? null;
  }

  get currentUser(): AuthToken | null {
    return this.currentUserSubject.value;
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  private saveToStorage(token: AuthToken) {
    localStorage.setItem(this.storageKey, JSON.stringify(token));
  }

  private loadFromStorage(): AuthToken | null {
    const s = localStorage.getItem(this.storageKey);
    return s ? JSON.parse(s) as AuthToken : null;
  }
}
