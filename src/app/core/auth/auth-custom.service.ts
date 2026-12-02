import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Observable, map, tap } from 'rxjs';
import { RegisterHikerDto, Hiker, LoginHikerDto } from '../models/hiker'; 
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment.development';

interface AuthResponse {
  token: string;
  hiker: Hiker;
}


@Injectable({
  providedIn: 'root',
})
export class AuthCustomService {
  
 private readonly apiUrl = `${environment.apiUri}/auth`

  private http = inject(HttpClient);
  private router = inject(Router);

  // private, writable state: only this service can change it
  private readonly _token = signal<string | null>(null);
  private readonly _currentUser = signal<Hiker | null>(null);

  // public, read-only state for components to use
  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._token() !== null);

  private expiryTimer?: ReturnType<typeof setTimeout>;

  get token(): string | null {
    return this._token();
  }


  
  addUser(hiker: RegisterHikerDto): Observable<Hiker> {
    return this.http.post<Hiker>(`${this.apiUrl}/register`, hiker);
  }

  login(userCredentials: LoginHikerDto): Observable<Hiker> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, userCredentials )
      .pipe(
        tap(res => {
          this._token.set(res.token);
          this._currentUser.set(res.hiker);
          this.startExpiryTimer(res.token);
        }),
        map(res => res.hiker)
      );
  }

  logout(): void {
    clearTimeout(this.expiryTimer);
    this._token.set(null);
    this._currentUser.set(null);
    this.router.navigate(['/login']);
  }


  // This reads the payload in the token and sets a timer based on the expiry

  private startExpiryTimer(token: string): void {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    const msLeft = payload.exp * 1000 - Date.now();

    clearTimeout(this.expiryTimer);
    this.expiryTimer = setTimeout(() => this.logout(), msLeft);
  }


}
