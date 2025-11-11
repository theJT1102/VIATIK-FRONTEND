import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterModule, Router } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar';// ajusta ruta

const API_BASE = '/api/rendidor';

@Component({
  selector: 'app-gasto',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, NavbarComponent],
  templateUrl: './gasto.html',
  styleUrls: ['./gasto.css']
})
export class GastoComponent {
  year = new Date().getFullYear();
  loading = false;
  successMsg: string | null = null;
  errorMsg: string | null = null;

  @Input() idPlanilla?: number;

  form!: FormGroup;

  constructor(private fb: FormBuilder, private http: HttpClient, public router: Router) {
    this.form = this.fb.group({
      tipoGasto: ['SUSTENTADO', Validators.required],
      rucProveedor: [''],
      serieDocumento: [''],
      fechaContabilizacion: [new Date().toISOString().slice(0, 10), Validators.required],
      fechaEmision: [new Date().toISOString().slice(0, 10), Validators.required],
      comentario: [''],
      detalleMonto: [0, [Validators.required, Validators.min(0.01)]],
      detalleDescripcion: ['', Validators.maxLength(250)]
    });
  }

  get detalleMonto() { return this.form.get('detalleMonto'); }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (!this.idPlanilla) {
      this.errorMsg = 'Seleccione o cree una planilla antes de agregar un gasto.';
      return;
    }

    this.loading = true;
    this.successMsg = this.errorMsg = null;

    const gastoDto = {
      tipoGasto: this.form.value.tipoGasto,
      rucProveedor: this.form.value.rucProveedor || null,
      serieDocumento: this.form.value.serieDocumento || null,
      fechaContabilizacion: this.form.value.fechaContabilizacion,
      fechaEmision: this.form.value.fechaEmision,
      comentario: this.form.value.comentario,
      detalle: {
        monto: Number(this.form.value.detalleMonto),
        descripcion: this.form.value.detalleDescripcion
      }
    };

    this.http.post<any>(`${API_BASE}/planillas/${this.idPlanilla}/gasto`, gastoDto).subscribe({
      next: () => {
        this.loading = false;
        this.successMsg = 'Gasto agregado correctamente';
        this.form.patchValue({ detalleMonto: 0, detalleDescripcion: '' });
      },
      error: err => {
        this.loading = false;
        this.errorMsg = err?.error?.message || 'Error al agregar gasto';
      }
    });
  }
}