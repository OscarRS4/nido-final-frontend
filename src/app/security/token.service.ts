import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Opcion } from './opcion';

const TOKEN_KEY = 'AuthToken';
const USERNAME_KEY = 'AuthUserName';
const AUTHORITIES_KEY = 'AuthAuthorities';
const NAME_KEY = 'AuthName';
const USER_ID_KEY = 'AuthUserId';
const OPCIONES_KEY = 'Opciones';

@Injectable({
  providedIn: 'root'
})
export class TokenService {

  roles: Array<string> = [];
  opciones: Array<Opcion> = [];

  private readonly isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  // En SSR (Node) no existe sessionStorage: se devuelve null / se ignora la escritura.
  private get storage(): Storage | null {
    return this.isBrowser ? window.sessionStorage : null;
  }

  private set(key: string, value: string): void {
    const s = this.storage;
    if (!s) return;
    s.removeItem(key);
    s.setItem(key, value);
  }

  private get(key: string): string | null {
    return this.storage?.getItem(key) ?? null;
  }

  public setToken(token: string): void {
    this.set(TOKEN_KEY, token);
  }

  public getToken(): any {
    return this.get(TOKEN_KEY);
  }

  public setUserId(name: any): void {
    this.set(USER_ID_KEY, name);
  }

  public getUserId(): any {
    return this.get(USER_ID_KEY);
  }

  public setUserNameComplete(name: string): void {
    this.set(NAME_KEY, name);
  }

  public getUserNameComplete(): any {
    return this.get(NAME_KEY);
  }

  public setUserName(userName: string): void {
    this.set(USERNAME_KEY, userName);
  }

  public getUserName(): any {
    return this.get(USERNAME_KEY);
  }

  public setAuthorities(authorities: string[]): void {
    this.set(AUTHORITIES_KEY, JSON.stringify(authorities));
  }

  public getAuthorities(): string[] {
    this.roles = [];
    const raw = this.get(AUTHORITIES_KEY);
    if (raw) {
      JSON.parse(raw).forEach((aux: any) => {
        // El rol puede venir como texto o como objeto con distintos nombres de campo
        const rol = typeof aux === 'string'
          ? aux
          : (aux?.authorities ?? aux?.authority ?? aux?.nombre ?? aux?.rol);
        if (rol) this.roles.push(rol);
      });
    }
    return this.roles;
  }

  public setOpciones(opciones: Opcion[]): void {
    this.set(OPCIONES_KEY, JSON.stringify(opciones));
  }

  public getOpciones(): Opcion[] {
    this.opciones = [];
    const raw = this.get(OPCIONES_KEY);
    if (raw) {
      JSON.parse(raw).forEach((aux: any) => {
        this.opciones.push(aux);
      });
    }
    return this.opciones;
  }

  /** Claims del JWT guardado (login, nombreCompleto, roles, etc.). null si no hay token o es inválido. */
  public getPayload(): any {
    const token = this.getToken();
    if (!token) return null;
    try {
      const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes)); // UTF-8: respeta tildes y ñ
    } catch {
      return null;
    }
  }

  public logOut(): void {
    this.storage?.clear();
  }
}

