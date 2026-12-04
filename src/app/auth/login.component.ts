import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2'
import { AuthService } from '../security/auth.service';
import { LoginUsuario } from '../security/login-usuario';
import { TokenService } from '../security/token.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MenuComponent } from '../menu/menu.component';
import { UsuarioPerfil } from '../models/usuario';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MenuComponent,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  isLogged = false;
  isLoginFail = false;
  cargando = false;
  verPassword = false;
  loginUsuario: LoginUsuario = {};
  roles: string[] = [];
  errMsj!: string;
  perfil: UsuarioPerfil | null = null;

  constructor(
    private tokenService: TokenService,
    private authService: AuthService,
    private router: Router
  ) {

   }

  ngOnInit() {

    // Mensaje dejado por el menú al cerrar sesión
    if (typeof window !== 'undefined') {
      const msg = window.sessionStorage.getItem('mensajeLogin');
      if (msg) {
        window.sessionStorage.removeItem('mensajeLogin');
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'info',
          title: msg,
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true
        });
      }
    }

    if (this.tokenService.getToken()) {

    this.isLogged = true;
    this.isLoginFail = false;
    this.roles = this.tokenService.getAuthorities();

    this.cargarPerfil();

    console.log("ngOnInit() >> Usuario con sesión activa");

    this.router.navigate(['/index']);

}

  }

  /** Arma el perfil solo con los datos (claims) del token JWT. */
  /** Arma el perfil solo con los datos (claims) del token JWT. */
cargarPerfil(): void {

    const p = this.tokenService.getPayload() ?? {};

    console.log("cargarPerfil() >> claims del token >>>", p);

    const id = this.tokenService.getUserId() ?? p.idUsuario;

    this.perfil = {
        idUsuario: id ? Number(id) : undefined,
        login: this.tokenService.getUserName() ?? p.login,
        nombreCompleto: this.tokenService.getUserNameComplete() ?? p.nombreCompleto,
        nombre: p.nombre,
        dni: p.dni,
        correo: p.correo,
        estado: p.estado,
        fechaRegistro: p.fechaRegistro,
        roles: this.tokenService.getAuthorities()
    };

}

  iniciales(): string {
    const nombre = (this.perfil?.nombreCompleto || this.perfil?.login || '?').trim();
    return nombre.split(/\s+/).slice(0, 2).map(x => x.charAt(0).toUpperCase()).join('');
  }

  // yyyy-MM-dd -> dd/MM/yyyy (sin pasar por Date para evitar desfase de zona horaria)
  fecha(f?: string): string {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(f ?? '');
    return m ? `${m[3]}/${m[2]}/${m[1]}` : (f || '');
  }

  onLogin(): void {

    this.cargando = true;

    console.log("onLogin() >> Inicio de autenticación");

    this.authService.login(this.loginUsuario).subscribe(

        (data: any) => {

            console.log("onLogin() >> Respuesta recibida");

            this.tokenService.setToken(data.token);

            const payload = this.tokenService.getPayload();

            console.log("onLogin() >> payload >>>", payload);

            if (!payload) {

                this.tokenService.logOut();
                this.cargando = false;
                this.isLogged = false;
                this.isLoginFail = true;

                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Token inválido'
                });

                return;
            }

            this.isLogged = true;
            this.isLoginFail = false;

            this.tokenService.setUserName(payload.login);
            this.tokenService.setUserNameComplete(payload.nombreCompleto);
            this.tokenService.setAuthorities(payload.roles ?? []);
            this.tokenService.setUserId(payload.idUsuario);
            this.tokenService.setOpciones(payload.opciones ?? []);

            this.roles = this.tokenService.getAuthorities();
            this.cargarPerfil();

            console.log("onLogin() >> Token recibido");
            console.log("onLogin() >> setUserName >>> " + this.tokenService.getUserName());
            console.log("onLogin() >> setUserNameComplete >>> " + this.tokenService.getUserNameComplete());
            console.log("onLogin() >> idUsuario >>> " + this.tokenService.getUserId());
            console.log("onLogin() >> roles >>> " + this.tokenService.getAuthorities());

            console.log("onLogin() >> opciones >>> INICIO >> ");

            this.tokenService.getOpciones().forEach(obj => {
                console.log(" >> onLogin() >> " + obj.nombre);
            });

            console.log("onLogin() >> opciones >>> FIN >> ");

            this.cargando = false;

            console.log("onLogin() >> Redireccionando al panel principal");

            this.router.navigate(['/index']);

        },

        (err: any) => {

            this.cargando = false;
            this.isLogged = false;
            this.isLoginFail = true;
            this.errMsj = err.message;

            console.log("onLogin() >> Error >>>", err.status, err.message);

            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: err.status === 401
                    ? 'Usuario no Autorizado'
                    : 'No se pudo iniciar sesión'
            });

        }
    );

  }

}
