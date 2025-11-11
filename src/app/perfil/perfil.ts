import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';

const API_ADMIN = '/api/admin';
const API_CATALOGOS = '/api/catalogos';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, NgbModule, FormsModule],
  templateUrl: './perfil.html',
  styleUrls: ['./perfil.css']
})
export class PerfilesComponent implements OnInit {
  perfiles: any[] = [];
  usuarios: any[] = [];
  empresas: any[] = [];
  almacenes: any[] = [];
  categorias: any[] = [];
  proyectos: any[] = [];

  loading = false;
  saving = false;

  modalForm!: FormGroup;
  editingId?: number;

  constructor(private http: HttpClient, private fb: FormBuilder, private modal: NgbModal) {}

  ngOnInit(): void {
    this.initForm();
    this.loadCatalogos();
    this.loadPerfiles();
  }

  private initForm() {
    this.modalForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(150)]],
      descripcion: [''],
      idEmpresa: [null],
      usuarios: [[]],   // [{ idUsuario, rol }]
      almacenes: [[]],  // [idAlmacen, ...]
      categorias: [[]], // [idCategoria, ...]
      proyectos: [[]]   // [idProyecto, ...]
    });
  }

  // --- Cargas iniciales ---
  private loadCatalogos() {
    // Usuarios
    this.http.get<any[]>(`${API_ADMIN}/usuarios`).subscribe(u => this.usuarios = u, () => this.usuarios = []);

    // Empresas (si tienes endpoint; si no, deja vacío)
    this.http.get<any[]>(`${API_CATALOGOS}/empresas`).subscribe(e => this.empresas = e, () => this.empresas = []);

    // Almacenes, Categorías, Proyectos
    this.http.get<any[]>(`${API_CATALOGOS}/almacenes`).subscribe(a => this.almacenes = a, () => this.almacenes = []);
    this.http.get<any[]>(`${API_CATALOGOS}/categorias-gasto`).subscribe(c => this.categorias = c, () => this.categorias = []);
    this.http.get<any[]>(`${API_CATALOGOS}/proyectos`).subscribe(p => this.proyectos = p, () => this.proyectos = []);
  }

  private loadPerfiles() {
    this.loading = true;
    this.http.get<any[]>(`${API_ADMIN}/perfiles`).subscribe({
      next: list => { this.perfiles = list || []; this.loading = false; },
      error: _ => { this.perfiles = []; this.loading = false; }
    });
  }

  // --- Modal create / edit ---
  openCreate(modalRef: any) {
    this.editingId = undefined;
    this.modalForm.reset({ usuarios: [], almacenes: [], categorias: [], proyectos: [] });
    this.modal.open(modalRef, { size: 'lg' });
  }

  openEdit(modalRef: any, perfil: any) {
    this.editingId = perfil.idPerfil;
    // Perfil puede devolver campos JSON; intenta mapearlos
    const usuarios = perfil.usuariosAsignados ?? perfil.usuarios ?? [];
    const almacenes = perfil.almacenesAsignados ?? perfil.almacenes ?? [];
    const categorias = perfil.categoriasAsignadas ?? perfil.categorias ?? [];
    const proyectos = perfil.proyectosAsignados ?? perfil.proyectos ?? [];

    this.modalForm.patchValue({
      nombre: perfil.nombre,
      descripcion: perfil.descripcion,
      idEmpresa: perfil.idEmpresa,
      usuarios,
      almacenes,
      categorias,
      proyectos
    });

    this.modal.open(modalRef, { size: 'lg' });
  }

  save(modalInstance: any) {
    if (this.modalForm.invalid) { this.modalForm.markAllAsTouched(); return; }

    const payload = {
      nombre: this.modalForm.value.nombre,
      descripcion: this.modalForm.value.descripcion,
      idEmpresa: this.modalForm.value.idEmpresa,
      usuarios: this.modalForm.value.usuarios || [],
      almacenes: this.modalForm.value.almacenes || [],
      categorias: this.modalForm.value.categorias || [],
      proyectos: this.modalForm.value.proyectos || []
    };

    this.saving = true;
    if (this.editingId) {
      this.http.put<any>(`${API_ADMIN}/perfiles/${this.editingId}`, payload).subscribe({
        next: () => { this.saving = false; modalInstance.close(); this.loadPerfiles(); },
        error: e => { this.saving = false; alert(e?.error?.message || 'Error actualizando perfil'); }
      });
    } else {
      this.http.post<any>(`${API_ADMIN}/perfiles`, payload).subscribe({
        next: () => { this.saving = false; modalInstance.close(); this.loadPerfiles(); },
        error: e => { this.saving = false; alert(e?.error?.message || 'Error creando perfil'); }
      });
    }
  }

  // utiles UI
  asStringUsuarios(usuariosJson: any) {
    if (!usuariosJson) return '';
    try {
      // puede venir como JsonNode/array
      return (usuariosJson || []).map((u: any) => `${u.idUsuario ?? u.id ?? u.idUser ?? u.idUser}-${u.rol ?? u.role ?? ''}`).join(', ');
    } catch {
      return '';
    }
  }
}