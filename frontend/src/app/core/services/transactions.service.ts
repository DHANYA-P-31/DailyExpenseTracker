import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Transaction {
  _id?: string;
  type: 'expense' | 'income' | 'lend' | 'borrow';
  date: string | Date;
  category?: string;
  amount: number;
  description?: string;
  reason?: string; // kept for backward compatibility
  transactionWithType?: 'Cash' | 'BankAccount' | 'Other';
  transactionWithName?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TransactionsService {
  constructor(private http: HttpClient) {}

  create(tx: Transaction) {
    return this.http.post<Transaction>('/api/transactions', tx);
  }

  list(filter?: { startDate?: string; endDate?: string; category?: string; type?: string }) {
    return this.http.get<Transaction[]>('/api/transactions', { params: filter as any });
  }

  update(id: string, tx: Partial<Transaction>) {
    return this.http.put<Transaction>(`/api/transactions/${id}`, tx);
  }

  delete(id: string) {
    return this.http.delete(`/api/transactions/${id}`);
  }

  summary() {
    return this.http.get('/api/transactions/summary');
  }
}
