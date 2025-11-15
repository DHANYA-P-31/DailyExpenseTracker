import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransactionsService } from '../../../core/services/transactions.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div>
      <h3>Reports</h3>
      <div *ngIf="summary">
  <div><strong>Balance:</strong> {{ summary.balance | currency:'INR':'symbol':'1.0-0' }}</div>
  <div><strong>Income:</strong> {{ summary.income | currency:'INR':'symbol':'1.0-0' }}</div>
  <div><strong>Expense:</strong> {{ summary.expense | currency:'INR':'symbol':'1.0-0' }}</div>
  <div><strong>Lend:</strong> {{ summary.lend | currency:'INR':'symbol':'1.0-0' }}</div>
  <div><strong>Borrow:</strong> {{ summary.borrow | currency:'INR':'symbol':'1.0-0' }}</div>
      </div>
      <div *ngIf="!summary">Loading...</div>
    </div>
  `,
  styles: ``
})
export class ReportsComponent implements OnInit {
  private tx = inject(TransactionsService);
  summary: any = null;

  ngOnInit() {
    this.tx.summary().subscribe((s) => (this.summary = s));
  }

}
