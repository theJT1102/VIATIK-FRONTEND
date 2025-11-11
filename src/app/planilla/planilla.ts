import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormArray,
  FormControl,
  Validators
} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterModule, Router } from '@angular/router';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';

const API_BASE = '/api/rendidor';

@Component({
  selector: 'app-planilla',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, NgbModule],
  templateUrl: './planilla.html',
  styleUrls: ['./planilla.css']
})
export class PlanillaComponent implements OnInit {
  year = new Date().getFullYear();
  user: any = null;
  perfiles: any[] = [];
  monedas = ['SOL', 'USD', 'EUR'];
  categoriasGasto: any[] = [];
  categoriasMovilidad: any[] = [];
  centrosCosto: any[] = [];
  almacenesPorPerfil: any[] = [];
  articulosCatalogo: any[] = [];
  movilidadLimites: any[] = [];

  form!: FormGroup;
  gastoForm!: FormGroup;

  createdPlanillaId?: number;
  creatingPlanilla = false;

  gastoType: 'SUSTENTADO' | 'MOVILIDAD' | 'ARTICULO' | null = null;

  maxLineasSustentado = 3;
  maxLineasMovilidad = 30;
  maxLineasArticulo = 30;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private modal: NgbModal
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(150)]],
      descripcion: [''],
      moneda: ['SOL', Validators.required],
      idPerfil: [null, Validators.required],
      idRendidor: [{ value: null, disabled: true }, Validators.required]
    });

    this.loadInitialData();
  }

  private loadInitialData() {
    // Simular / reemplazar por llamadas reales
    this.http.get('/api/me').subscribe({
      next: (u: any) => {
        this.user = u;
        const idR = u?.idPerfil ?? u?.id ?? null;
        this.form.get('idRendidor')?.setValue(idR);
      },
      error: () => {
        this.user = { nombre: 'Invitado', id: null, idPerfil: null, dni: null };
        this.form.get('idRendidor')?.setValue(null);
      }
    });

    this.http.get<any[]>('/api/catalogos/perfiles').subscribe(p => (this.perfiles = p), () => (this.perfiles = []));
    this.http.get<any[]>('/api/catalogos/categorias-gasto').subscribe(c => (this.categoriasGasto = c), () => (this.categoriasGasto = []));
    this.http.get<any[]>('/api/catalogos/categorias-movilidad').subscribe(c => (this.categoriasMovilidad = c), () => (this.categoriasMovilidad = []));
    this.http.get<any[]>('/api/catalogos/centros-costo').subscribe(c => (this.centrosCosto = c), () => (this.centrosCosto = []));
    this.http.get<any[]>('/api/catalogos/almacenes-por-perfil').subscribe(a => (this.almacenesPorPerfil = a), () => (this.almacenesPorPerfil = []));
    this.http.get<any[]>('/api/catalogos/articulos').subscribe(a => (this.articulosCatalogo = a), () => (this.articulosCatalogo = []));
    this.http.get<any[]>('/api/catalogos/movilidad-limites').subscribe(m => (this.movilidadLimites = m), () => (this.movilidadLimites = []));
  }

  // ------- Planilla -------
  createPlanilla() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.creatingPlanilla = true;
    const dto = {
      idFondo: 1, // ajustar según flujo de selección de fondo
      nombre: this.form.value.nombre,
      descripcion: this.form.value.descripcion,
      moneda: this.form.value.moneda,
      idPerfil: Number(this.form.value.idPerfil),
      gastos: []
    };

    this.http.post<any>(`${API_BASE}/planillas`, dto).subscribe({
      next: (res) => {
        this.creatingPlanilla = false;
        this.createdPlanillaId = res.idRegistro ?? res.id ?? res.idPlanilla;
        // Si backend devuelve el objeto completo, ajusta
      },
      error: (err) => {
        this.creatingPlanilla = false;
        alert(err?.error?.message || 'Error creando planilla');
      }
    });
  }

  // ------- Modal y gasto form -------
  openGastoModal(content: any, tipo: 'SUSTENTADO' | 'MOVILIDAD' | 'ARTICULO') {
    if (!this.createdPlanillaId) {
      alert('Crea o selecciona una planilla antes de agregar gastos.');
      return;
    }
    this.gastoType = tipo;
    this.buildGastoForm(tipo);
    this.modal.open(content, { size: 'lg', scrollable: true });
  }

  private buildGastoForm(tipo: 'SUSTENTADO' | 'MOVILIDAD' | 'ARTICULO') {
    this.gastoForm = this.fb.group({
      tipoGasto: [tipo, Validators.required],
      rucProveedor: [''],
      serieDocumento: [''],
      fechaRegistro: [{ value: new Date().toISOString().slice(0, 10), disabled: true }],
      fechaContabilizacion: [new Date().toISOString().slice(0, 10), Validators.required],
      fechaEmision: [new Date().toISOString().slice(0, 10), Validators.required],
      comentario: [''],
      detalle: this.fb.group({})
    });

    const detalle = this.gastoForm.get('detalle') as FormGroup;

    if (tipo === 'SUSTENTADO') {
      detalle.addControl('lineas', this.fb.array([]));
      detalle.addControl('precioBruto', new FormControl(0));
      detalle.addControl('igv', new FormControl(0));
      detalle.addControl('total', new FormControl(0));
    } else if (tipo === 'MOVILIDAD') {
      detalle.addControl('idCategoriaMovilidad', new FormControl(null, Validators.required));
      detalle.addControl('rutas', this.fb.array([]));
      detalle.addControl('totalGeneral', new FormControl(0));
      // Autocompletar según reglas de negocio
      const dni = this.user?.dni ?? '';
      this.gastoForm.get('rucProveedor')?.setValue(dni);
      this.gastoForm.get('serieDocumento')?.setValue(this.generateMobilitySerie());
    } else if (tipo === 'ARTICULO') {
      detalle.addControl('items', this.fb.array([]));
      detalle.addControl('precioBruto', new FormControl(0));
      detalle.addControl('igv', new FormControl(0));
      detalle.addControl('total', new FormControl(0));
      // filtrar almacenes por perfil si aplicable
      const idPerfil = Number(this.form.value.idPerfil);
      const filtrados = this.almacenesPorPerfil.filter(a => a.idPerfil === idPerfil);
      if (filtrados.length) this.almacenesPorPerfil = filtrados;
    }
  }

  private generateMobilitySerie(): string {
    const rand = Math.floor(Math.random() * 90000) + 10000;
    return `B111-${rand}`;
  }

  // ------- SUSTENTADO (lineas) -------
  get lineasSustentado(): FormArray {
    return (this.gastoForm.get('detalle') as FormGroup).get('lineas') as FormArray;
  }

  addLineaSustentado() {
    if (this.lineasSustentado.length >= this.maxLineasSustentado) return;
    const fg = this.fb.group({
      idCategoria: [null, Validators.required],
      tipoImpuesto: ['I18', Validators.required],
      totalLinea: [0, [Validators.required, Validators.min(0.01)]],
      idCentroCosto: [null, Validators.required]
    });
    this.lineasSustentado.push(fg);
    this.recalcularSustentado();
  }

  removeLineaSustentado(index: number) {
    this.lineasSustentado.removeAt(index);
    this.recalcularSustentado();
  }

  recalcularSustentado() {
    const arr = this.lineasSustentado.controls;
    let precioBruto = 0;
    let igv = 0;
    let total = 0;
    arr.forEach(c => {
      const t = Number(c.get('totalLinea')?.value || 0);
      const imp = c.get('tipoImpuesto')?.value;
      total += t;
      if (imp === 'I18') {
        const bruto = t / 1.18;
        precioBruto += bruto;
        igv += t - bruto;
      } else if (imp === 'I10') {
        const bruto = t / 1.10;
        precioBruto += bruto;
        igv += t - bruto;
      } else {
        precioBruto += t;
      }
    });
    const detalle = this.gastoForm.get('detalle') as FormGroup;
    detalle.get('precioBruto')?.setValue(Number(precioBruto.toFixed(2)));
    detalle.get('igv')?.setValue(Number(igv.toFixed(2)));
    detalle.get('total')?.setValue(Number(total.toFixed(2)));
  }

  // ------- MOVILIDAD (rutas) -------
  get rutasMovilidad(): FormArray {
    return (this.gastoForm.get('detalle') as FormGroup).get('rutas') as FormArray;
  }

  addRutaMovilidad() {
    if (this.rutasMovilidad.length >= this.maxLineasMovilidad) return;
    const fg = this.fb.group({
      puntoPartida: ['', Validators.required],
      puntoDestino: ['', Validators.required],
      fecha: [new Date().toISOString().slice(0, 10), Validators.required],
      total: [0, [Validators.required, Validators.min(0.01)]],
      descripcion: ['CLIENTES', Validators.required]
    });
    this.rutasMovilidad.push(fg);
    this.recalcularMovilidad();
  }

  removeRutaMovilidad(i: number) {
    this.rutasMovilidad.removeAt(i);
    this.recalcularMovilidad();
  }

  recalcularMovilidad() {
    const arr = this.rutasMovilidad.controls;
    let suma = 0;
    arr.forEach(c => {
      suma += Number(c.get('total')?.value || 0);
    });
    (this.gastoForm.get('detalle') as FormGroup).get('totalGeneral')?.setValue(Number(suma.toFixed(2)));
  }

  validarLimiteDiario(rutaIndex: number): boolean {
    const ruta = this.rutasMovilidad.at(rutaIndex).value;
    const idCat = this.gastoForm.get('detalle')?.get('idCategoriaMovilidad')?.value;
    if (!idCat) return true;
    const limite = this.movilidadLimites.find(m => m.idCategoriaMovilidad === idCat);
    if (!limite) return true;
    return Number(ruta.total) <= Number(limite.limiteDiario);
  }

  // ------- ARTICULO (items) -------
  get itemsArticulo(): FormArray {
    return (this.gastoForm.get('detalle') as FormGroup).get('items') as FormArray;
  }

  addItemArticulo() {
    if (this.itemsArticulo.length >= this.maxLineasArticulo) return;
    const fg = this.fb.group({
      idArticulo: [null, Validators.required],
      idAlmacen: [null, Validators.required],
      idUnidadMedida: [null, Validators.required],
      cantidad: [1, [Validators.required, Validators.min(0.000001)]],
      precioUnitario: [0, [Validators.required, Validators.min(0.000001)]]
    });
    this.itemsArticulo.push(fg);
    this.recalcularArticulo();
  }

  removeItemArticulo(i: number) {
    this.itemsArticulo.removeAt(i);
    this.recalcularArticulo();
  }

  onSelectArticulo(index: number, articulo: any) {
    const ctrl = this.itemsArticulo.at(index);
    ctrl.get('idArticulo')?.setValue(articulo.idArticulo);
    ctrl.get('idUnidadMedida')?.setValue(articulo.idUnidadMedidaDefault);
  }

  recalcularArticulo() {
    const arr = this.itemsArticulo.controls;
    let precioBruto = 0;
    arr.forEach(c => {
      const cant = Number(c.get('cantidad')?.value || 0);
      const pu = Number(c.get('precioUnitario')?.value || 0);
      precioBruto += cant * pu;
    });
    const igv = Number((precioBruto * 0.18).toFixed(2));
    const total = Number((precioBruto + igv).toFixed(2));
    const detalle = this.gastoForm.get('detalle') as FormGroup;
    detalle.get('precioBruto')?.setValue(Number(precioBruto.toFixed(2)));
    detalle.get('igv')?.setValue(igv);
    detalle.get('total')?.setValue(total);
  }

  // ------- Guardar gasto -------
  saveGasto(modalRef: any) {
    if (!this.gastoForm) return;
    const raw = {
      ...this.gastoForm.getRawValue(),
      detalle: this.gastoForm.get('detalle')?.value
    };

    // Validaciones de fechas
    if (new Date(raw.fechaEmision) > new Date(raw.fechaContabilizacion)) {
      alert('Fecha de emisión no puede ser mayor a la fecha de contabilización');
      return;
    }

    if (raw.tipoGasto === 'SUSTENTADO') {
      if ((raw.detalle.lineas || []).length === 0) { alert('Agrega al menos una línea'); return; }
      this.recalcularSustentado();
    } else if (raw.tipoGasto === 'MOVILIDAD') {
      if ((raw.detalle.rutas || []).length === 0) { alert('Agrega al menos una ruta'); return; }
      for (let i = 0; i < (raw.detalle.rutas || []).length; i++) {
        if (!this.validarLimiteDiario(i)) { alert('Una ruta excede el límite diario para la categoría seleccionada'); return; }
      }
      this.recalcularMovilidad();
    } else if (raw.tipoGasto === 'ARTICULO') {
      if ((raw.detalle.items || []).length === 0) { alert('Agrega al menos un artículo'); return; }
      this.recalcularArticulo();
    }

    const gastoDto = {
      tipoGasto: raw.tipoGasto,
      rucProveedor: raw.rucProveedor || null,
      serieDocumento: raw.serieDocumento || null,
      fechaContabilizacion: raw.fechaContabilizacion,
      fechaEmision: raw.fechaEmision,
      comentario: raw.comentario,
      detalle: raw.detalle
    };

    this.http.post<any>(`${API_BASE}/planillas/${this.createdPlanillaId}/gasto`, gastoDto).subscribe({
      next: () => {
        modalRef.close();
        alert('Gasto guardado correctamente');
      },
      error: (err) => {
        alert(err?.error?.message || 'Error guardando gasto');
      }
    });
  }

  // ------- Enviar planilla -------
  enviarPlanilla() {
    if (!this.createdPlanillaId) { alert('No hay planilla creada'); return; }
    this.http.put<any>(`${API_BASE}/planillas/${this.createdPlanillaId}/enviar`, {}).subscribe({
      next: () => {
        alert('Planilla enviada para aprobación');
        this.router.navigate(['/planillas']);
      },
      error: (err) => { alert(err?.error?.message || 'Error enviando planilla'); }
    });
  }
}