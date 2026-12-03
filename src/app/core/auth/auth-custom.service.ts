import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Observable, finalize, shareReplay, map, tap } from 'rxjs';
import { RegisterHikerDto, Hiker, LoginHikerDto } from '../models/hiker'; 
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment.development';

interface AuthResponse {
  token: string;
}

// What the API puts inside the JWT payload
interface TokenPayload {
  sub: string;
  email: string;
  username: string;
  iat: number; // issued at (seconds since 1970)
  exp: number; // expires at (seconds since 1970)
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

  private refreshTimer?: ReturnType<typeof setTimeout>;
  private refreshInProgress$?: Observable<string>;

  get token(): string | null {
    return this._token();
  }


  
  addUser(hiker: RegisterHikerDto): Observable<Hiker> {
    return this.http.post<Hiker>(`${this.apiUrl}/register`, hiker);
  }

  login(userCredentials: LoginHikerDto): Observable<void> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, userCredentials, {
        withCredentials: true})
        .pipe(
          tap(res => this.setSession(res)),
          map(res => undefined)
      
    );
  }

  logout(): void {
    this.http
      .post(`${this.apiUrl}/logout`, {}, { withCredentials: true })
      .subscribe({ error: () => { } });

    this.clearSession();

    this.router.navigate(['/login']);

  }


  //This takes the jwt and returns an object with the payload.
  private decodeToken(token: string): TokenPayload {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64)) as TokenPayload;
  }

  //This uses the expiry date from the payload and sets an timer which will call the refresh method when the timer goes off.
  private scheduleRefresh(payload: TokenPayload): void {

    const msLeft = payload.exp * 1000 - Date.now();
    const refreshIn = Math.max(msLeft - 30_000, 0); // 30 seconds early

    clearTimeout(this.refreshTimer);
   this.refreshTimer = setTimeout(() => {
      this.refresh().subscribe({ error: () => this.logout() });
    }, refreshIn);
  }

  //This takes the payload from the jwt and sets the currentUser signal. This means we can now display the user name or email anywhere in our front end.
  private setSession(res: AuthResponse): void {
    this._token.set(res.token);
    const payload = this.decodeToken(res.token);
    this._currentUser.set({
      _id : payload.sub,
      username: payload.username,
      email: payload.email});

    this.scheduleRefresh(payload);
  }

  //This will tidy up when the user logsout. It cancels the timer and it clears the values from the signals.
    private clearSession(): void {
    clearTimeout(this.refreshTimer);
    this._token.set(null);
    this._currentUser.set(null);
  }

  // Swap the refresh-token cookie for a new access token.
  // Returns the new access token so the interceptor can retry the failed request.
  refresh(): Observable<string> {
    if (!this.refreshInProgress$) {
            this.refreshInProgress$ = this.http
        .post<AuthResponse>(`${this.apiUrl}/refresh`, {}, { withCredentials: true })
        .pipe(
          tap(res => this.setSession(res)),
          map(res => res.token),
          finalize(() => (this.refreshInProgress$ = undefined)),
          shareReplay(1)
        );
    }
    return this.refreshInProgress$;
  }


}
