import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { tap, catchError, finalize, shareReplay } from 'rxjs/operators';
import { LoginRequest, RegisterRequest, AuthResponse, User } from '../../shared/models/models';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment.network';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = `${environment.apiUrl}/api/auth`;

  private currentUserSubject = new BehaviorSubject<User | null>(AuthService.readStoredUser());
  public currentUser$ = this.currentUserSubject.asObservable();

  private loadingMe = false;

  constructor(private http: HttpClient, private router: Router) {}


  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  public get token(): string | null {
    return localStorage.getItem('token');
  }

  
  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, request).pipe(
      tap(res => this.handleAuthResponse(res)),
      tap(() => this.loadCurrentUser())
    );
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
      tap(res => this.handleAuthResponse(res)),
      tap(() => this.loadCurrentUser())
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.router.navigate(['/auth/login']);
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  isAdmin(): boolean {
    return this.currentUserValue?.role === 'ADMIN';
  }

 
  loadCurrentUser(): void {
    if (!this.token) {
      this.currentUserSubject.next(null);
      return;
    }

    if (this.loadingMe) return; 

    this.loadingMe = true;

    this.http.get<User>(`${this.apiUrl}/me`).pipe(
      tap(user => {
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
      }),
      catchError(() => {
        this.currentUserSubject.next(null);
        localStorage.removeItem('currentUser');
        return of(null);
      }),
      finalize(() => (this.loadingMe = false))
    ).subscribe();
  }

  //  version observable (ex: guard)
  fetchCurrentUserOnce(): Observable<User | null> {
    if (!this.token) return of(null);

    return this.http.get<User>(`${this.apiUrl}/me`).pipe(
      tap(user => {
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
      }),
      catchError(() => of(null)),
      shareReplay(1)
    );
  }

  
  updateProfile(updates: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/profile`, updates).pipe(
      tap(user => {
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
      })
    );
  }

  getWalletBalance(): Observable<{ balance: number }> {
    return this.http.get<{ balance: number }>(`${this.apiUrl}/wallet/balance`);
  }

  
  private handleAuthResponse(response: AuthResponse): void {
    localStorage.setItem('token', response.token);

   
    const user: User = {
      id: response.id,
      email: response.email,
      firstName: response.firstName,
      lastName: response.lastName,
      role: response.role as 'ADMIN' | 'CLIENT',
      walletBalance: 0
    };

    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  private static safeParse(json: string | null): any {
    try { return json ? JSON.parse(json) : null; } catch { return null; }
  }

  private static isValidUser(u: any): u is User {
    return !!u && typeof u === 'object' && 'email' in u && 'id' in u;
  }

  private static readStoredUser(): User | null {
    const raw = localStorage.getItem('currentUser');
    const parsed = AuthService.safeParse(raw);
    return AuthService.isValidUser(parsed) ? parsed : null;
  }
}
