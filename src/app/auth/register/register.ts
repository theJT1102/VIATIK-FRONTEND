import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth';
import { UsuarioRegistro } from '../../core/models/usuario-registro.model';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  error: string | null = null;
  roles: any[] = [];
  empresas: { idEmpresa: number; nombre: string }[] = [];
  successMsg: string | null = null;


  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private http: HttpClient,
    private router: Router,
  ) {
    this.form = this.fb.group({
      username: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      nombreCompleto: ['', Validators.required],
      idRol: [2, Validators.required],
      idEmpresa: [1, Validators.required] // predeterminado a 1 (BASA)
    });
  }

  ngOnInit(): void {
    // Hardcode de empresas para evitar tocar backend ahora
    this.empresas = [
      { idEmpresa: 1, nombre: 'BASA' },
      { idEmpresa: 2, nombre: 'EISAC' },
      { idEmpresa: 3, nombre: 'FACUSA' }
    ];

    // si quieres mantener la carga remota en el futuro, descomenta:
    // this.http.get('/viatik-api/api/roles').subscribe(r => this.roles = (r as any) || []);
    // this.http.get('/viatik-api/api/empresas').subscribe(e => this.empresas = (e as any) || []);
  }

  submit() {
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }

  this.loading = true;
  this.error = null;
  this.successMsg = null; // propiedad opcional para mensaje de éxito

  const raw = this.form.getRawValue();
  const payload: UsuarioRegistro = {
    username: String(raw.username),
    password: String(raw.password),
    nombreCompleto: String(raw.nombreCompleto),
    idRol: Number(raw.idRol),
    idEmpresa: Number(raw.idEmpresa)
  };

  console.log('Register payload:', payload);

  this.auth.register(payload).subscribe({
    next: resp => {
      console.log('register success resp:', resp);
      this.loading = false;
      this.successMsg = 'Registro exitoso. Redirigiendo al login...';

      // esperar un momento para que el usuario vea el mensaje (opcional)
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 900);
    },
    error: err => {
      console.error('register error:', err);
      this.loading = false;

      // Normaliza el mensaje de error para no mostrar [object Object]
      const serverMsg = err?.error?.message ?? err?.message ?? err?.error ?? err;
      this.error = typeof serverMsg === 'string' ? serverMsg : JSON.stringify(serverMsg);
    }
  });
}

}