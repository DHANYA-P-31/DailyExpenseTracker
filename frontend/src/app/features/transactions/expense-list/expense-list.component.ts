import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { TransactionsService } from '../../../core/services/transactions.service';
import { MatListModule } from '@angular/material/list';
import { MatCardModule } from '@angular/material/card';


@Component({
  selector: 'app-expense-list',
  standalone: true,
  imports: [CommonModule, MatListModule, MatCardModule],
  providers: [DatePipe, CurrencyPipe],
  template: `
    <mat-card>
      <mat-card-title>Summary</mat-card-title>
      <mat-card-content>
  <div class="summary-row"><span>Balance</span><strong>{{ summary?.balance | currency:'INR':'symbol':'1.0-0' }}</strong></div>
  <div class="summary-row"><span>Income</span><span>{{ summary?.income | currency:'INR':'symbol':'1.0-0' }}</span></div>
  <div class="summary-row"><span>Expense</span><span>{{ summary?.expense | currency:'INR':'symbol':'1.0-0' }}</span></div>
  <div class="summary-row"><span>Lend</span><span>{{ summary?.lend | currency:'INR':'symbol':'1.0-0' }}</span></div>
  <div class="summary-row"><span>Borrow</span><span>{{ summary?.borrow | currency:'INR':'symbol':'1.0-0' }}</span></div>
      </mat-card-content>
    </mat-card>

    <mat-card style="margin-top:12px">
      <mat-card-title>Transactions</mat-card-title>
      <mat-list>
        <mat-list-item *ngFor="let t of transactions">
          <div style="width:100%;display:flex;align-items:center;gap:12px">
            <div style="flex:1">
              <div style="font-weight:600">{{ t.type | titlecase }} <span *ngIf="t.category">— {{ t.category }}</span></div>
              <div class="muted">{{ t.description || t.reason || '-' }} • {{ t.date | date:'mediumDate' }}</div>
            </div>
            <div style="text-align:right">
              <div class="amount">{{ t.amount | currency:'INR':'symbol':'1.0-0' }}</div>
              <div class="muted" style="font-size:12px">{{ t.transactionWithType || t.transactionWithName || '' }}<span *ngIf="t.transactionWithName"> — {{ t.transactionWithName }}</span></div>
            </div>
          </div>
        </mat-list-item>
      </mat-list>
    </mat-card>
  `,
  styles: `
    .summary-row{display:flex;justify-content:space-between;padding:6px 0}
    .muted{color:rgba(0,0,0,0.6)}
    .amount{margin-left:auto;font-weight:600}
  `
})
export class ExpenseListComponent implements OnInit {
  private tx = inject(TransactionsService);
  transactions: any[] = [];
  summary: any = null;

  ngOnInit() {
    this.load();
    this.tx.summary().subscribe((s) => (this.summary = s));
  }

  load() {
    this.tx.list().subscribe((list) => (this.transactions = list));
  }
}
