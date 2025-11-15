import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { Router, RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, RouterModule],
  template: `
    <div class="signup-card">
      <h2>Create account</h2>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <mat-form-field class="full-width">
          <mat-label>Name</mat-label>
          <input matInput formControlName="name" />
        </mat-form-field>

        <mat-form-field class="full-width">
          <mat-label>Email</mat-label>
          <input matInput formControlName="email" />
        </mat-form-field>

        <mat-form-field class="full-width">
          <mat-label>Password</mat-label>
          <input matInput type="password" formControlName="password" />
        </mat-form-field>

        <div style="display:flex;justify-content:space-between;align-items:center">
          <button mat-flat-button color="primary" type="submit">Sign up</button>
          <a routerLink="/login">Already have an account?</a>
        </div>
      </form>
    </div>
  `,
  styles: `
    .signup-card{max-width:480px;margin:0 auto;padding:16px}
  `
})
export class SignupComponent {
  form = null as any;
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  constructor() {
    this.form = this.fb.group({ name: [''], email: [''], password: [''] });
  }

  submit() {
    if (this.form.invalid) return;
    this.auth.signup(this.form.value as { name?: string; email: string; password: string }).subscribe({ next: () => this.router.navigate(['/transactions']), error: (e) => alert(e.error?.message || e.message) });
  }
}
