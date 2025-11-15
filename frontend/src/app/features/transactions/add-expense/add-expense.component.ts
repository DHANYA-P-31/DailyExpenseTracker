import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TransactionsService } from '../../../core/services/transactions.service';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-add-expense',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <div class="add-card">
      <h3>Add transaction</h3>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="form-row">
          <mat-form-field>
            <mat-label>Type</mat-label>
            <mat-select formControlName="type" (selectionChange)="typeChanged($any($event).value)">
              <mat-option value="expense">Expense</mat-option>
              <mat-option value="income">Income</mat-option>
              <mat-option value="lend">Lend</mat-option>
              <mat-option value="borrow">Borrow</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field>
            <mat-label>Date</mat-label>
            <input matInput type="date" formControlName="date" />
          </mat-form-field>
        </div>

        <!-- Category only for income/expense -->
        <div class="form-row" *ngIf="form.value.type === 'expense' || form.value.type === 'income'">
          <mat-form-field class="full-width">
            <mat-label>Category</mat-label>
            <mat-select formControlName="category" (selectionChange)="onCategoryChange($any($event).value)">
              <mat-option *ngFor="let c of (form.value.type === 'expense' ? expenseCategories : incomeCategories)" [value]="c">{{c}}</mat-option>
              <mat-option value="Other">Other</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="form-row" *ngIf="showCustomCategory">
          <mat-form-field class="full-width">
            <mat-label>Custom category</mat-label>
            <input matInput formControlName="customCategory" />
          </mat-form-field>
        </div>

        <div class="form-row">
          <mat-form-field>
            <mat-label>Amount</mat-label>
            <input matInput type="number" formControlName="amount" />
          </mat-form-field>

          <mat-form-field>
            <mat-label>Transaction With</mat-label>
            <mat-select formControlName="transactionWithType">
              <mat-option value="Cash">Cash</mat-option>
              <mat-option value="BankAccount">BankAccount</mat-option>
            </mat-select>
          </mat-form-field>

          <!-- For lend/borrow show counterparty name -->
          <mat-form-field *ngIf="form.value.type === 'lend' || form.value.type === 'borrow'" class="full-width">
            <mat-label>Counterparty</mat-label>
            <input matInput formControlName="transactionWithName" />
          </mat-form-field>
        </div>

        <mat-form-field class="full-width">
          <mat-label>Description</mat-label>
          <input matInput formControlName="description" />
        </mat-form-field>

        <div style="margin-top:12px">
          <button mat-flat-button color="primary" type="submit">Save</button>
        </div>
      </form>
    </div>
  `,
  styles: `
    .add-card{max-width:760px;margin:0 auto}
    .form-row{display:flex;gap:12px;align-items:center;margin-bottom:12px}
  `
})
export class AddExpenseComponent {
  form = null as any;
  private fb = inject(FormBuilder);
  private tx = inject(TransactionsService);
  private router = inject(Router);
  expenseCategories = ['Food', 'Transport', 'Bills', 'Entertainment', 'Travel', 'Shopping'];
  incomeCategories = ['Salary', 'Bonus', 'Interest', 'Investment'];
  showCustomCategory = false;

  constructor() {
    this.form = this.fb.group({ type: ['expense'], date: [''], category: [''], customCategory: [''], amount: [0], description: [''], reason: [''], transactionWithType: ['Cash'], transactionWithName: [''] });
    this.typeChanged(this.form.value.type);
  }

  submit() {
    if (!this.form) return;
    const payload: any = { ...this.form.value };
    // map custom category
    if (payload.category === 'Other' && payload.customCategory) {
      payload.category = payload.customCategory;
    }
    delete payload.customCategory;

    // For lend/borrow, remove category and use transactionWithName as counterparty
    if (payload.type === 'lend' || payload.type === 'borrow') {
      payload.category = undefined;
      // move transactionWithName if present
    }

    // Use description (preferred) and keep reason for compatibility
    if (payload.description === '' && payload.reason) payload.description = payload.reason;

    this.tx.create(payload).subscribe({ next: () => this.router.navigate(['/transactions']), error: (e) => alert(e.error?.message || e.message) });
  }

  onCategoryChange(val: string) {
    this.showCustomCategory = val === 'Other';
  }

  typeChanged(val: string) {
    // reset category for lend/borrow
    if (val === 'lend' || val === 'borrow') {
      this.form.patchValue({ category: '', customCategory: '' });
      this.showCustomCategory = false;
    }
    // ensure category exists for income/expense - UI will show
  }
}
