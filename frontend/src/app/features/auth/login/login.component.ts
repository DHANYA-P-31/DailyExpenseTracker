import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { Router, RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <div class="login-card">
      <h2>Login</h2>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <mat-form-field class="full-width">
          <mat-label>Email</mat-label>
          <input matInput formControlName="email" />
        </mat-form-field>

        <mat-form-field class="full-width">
          <mat-label>Password</mat-label>
          <input matInput type="password" formControlName="password" />
        </mat-form-field>

        <div class="form-actions">
          <button mat-flat-button color="primary" type="submit">Login</button>
          <a routerLink="/signup">Create account</a>
        </div>
      </form>
    </div>
  `,
  styles: `
    .login-card{max-width:420px;margin:0 auto;padding:16px}
    .form-actions{display:flex;justify-content:space-between;align-items:center;margin-top:12px}
  `
})
export class LoginComponent {
  form = null as any;
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  constructor() {
    this.form = this.fb.group({ email: [''], password: [''] });
  }

  submit() {
    if (this.form.invalid) return;
  this.auth.login(this.form.value as { email: string; password: string }).subscribe({ next: () => this.router.navigate(['/transactions']), error: (e) => alert(e.error?.message || e.message) });
  }

}
