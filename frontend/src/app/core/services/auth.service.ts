import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';

interface AuthResponse {
  token: string;
  user: { id: string; name?: string; email: string };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(private http: HttpClient) {}

  signup(payload: { name?: string; email: string; password: string }) {
    return this.http.post<AuthResponse>('/api/auth/signup', payload).pipe(
      tap((res) => {
        localStorage.setItem('token', res.token);
      })
    );
  }

  login(payload: { email: string; password: string }) {
    return this.http.post<AuthResponse>('/api/auth/login', payload).pipe(
      tap((res) => {
        localStorage.setItem('token', res.token);
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
  }
}
