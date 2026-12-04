import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MenuComponent } from '../../menu/menu.component';
import { UsuarioRegistro } from '../../models/usuario';
import { Rol } from '../../models/rol';
import { UsuarioService } from '../../services/usuario-service';
import { RolService } from '../../services/rol-service';

import Swal from 'sweetalert2';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-registro-usuario',
  imports: [
    MenuComponent,
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatToolbarModule,
    MatProgressBarModule
  ],
  templateUrl: './registro-usuario.html',
  styleUrl: './registro-usuario.css'
})
export class RegistroUsuario implements OnInit {

  formsRegistra: FormGroup;

  lstRoles: Rol[] = [];

  ocultarPassword = true;
  cargando = false;
  cargandoRoles = false;

  constructor(
    private formBuilder: FormBuilder,
    private usuarioService: UsuarioService,
    private rolService: RolService,
    private cdr: ChangeDetectorRef
  ) {

    this.formsRegistra = this.formBuilder.group({

      nombre: ['', [
        Validators.required
      ]],

      apellido: ['', [
        Validators.required
      ]],

      dni: ['', [
        Validators.required,
        Validators.pattern('^[0-9]{8}$')
      ]],

      login: ['', [
        Validators.required
      ]],

      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(72)
      ]],

      correo: ['', [
        Validators.required,
        Validators.email
      ]],

      estado: ['ACTIVO', [
        Validators.required
      ]],

      idRol: [null, [
        Validators.required
      ]]
    });
  }

  ngOnInit(): void {
    this.cargarRoles();
  }

  cargarRoles(): void {

    this.cargandoRoles = true;

    this.rolService.listaActivos()
      .pipe(finalize(() => {
        this.cargandoRoles = false;
        this.cdr.detectChanges();
      }))
      .subscribe({

        next: (data) => {
          this.lstRoles = data;
        },

        error: () => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudieron cargar los roles'
          });
        }
      });
  }

  registra(): void {

    if (this.cargando) {
      return;
    }

    if (this.formsRegistra.invalid) {

      this.formsRegistra.markAllAsTouched();

      Swal.fire({
        icon: 'warning',
        title: 'Datos incompletos',
        text: 'Complete correctamente todos los campos'
      });

      return;
    }

    const obj: UsuarioRegistro = this.formsRegistra.getRawValue();

    if (new TextEncoder().encode(obj.password).length > 72) {
      Swal.fire({
        icon: 'warning',
        title: 'Contraseña inválida',
        text: 'La contraseña no debe superar los 72 bytes'
      });
      return;
    }

    this.cargando = true;

    this.usuarioService.registrarUsuario(obj)
      .pipe(finalize(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      }))
      .subscribe({

        next: (data) => {

          Swal.fire({
            icon: 'success',
            title: 'Registro exitoso',
            text: data.mensaje,
            confirmButtonColor: '#0D3D4C'
          });

          this.limpiar();
        },

        error: (err) => {

          let mensaje = err.error?.message
            || err.error?.mensaje
            || 'No se pudo registrar el usuario';

          if (err.status === 403) {
            mensaje = 'No tiene permisos para registrar usuarios';
          }

          if (err.status === 409 && !err.error?.message
              && !err.error?.mensaje) {
            mensaje = 'El login, DNI o correo ya se encuentra registrado';
          }

          Swal.fire({
            icon: 'error',
            title: err.status === 409
              ? 'Usuario duplicado'
              : 'Error de registro',
            text: mensaje,
            confirmButtonColor: '#0D3D4C'
          });
        }
      });
  }

  limpiar(): void {

    this.formsRegistra.reset({
      nombre: '',
      apellido: '',
      dni: '',
      login: '',
      password: '',
      correo: '',
      estado: 'ACTIVO',
      idRol: null
    });

    this.ocultarPassword = true;
  }
}