import { inject, Injectable, signal } from '@angular/core';
import { Transaction } from '../domain/transaction.model';
import { TransactionsRepository } from '../data/transactions.repository';

/** Signal-based store for transactions feature */
@Injectable({ providedIn: 'root' })
export class TransactionsStore {
  private readonly repo = inject(TransactionsRepository);

  private readonly _transactions = signal<Transaction[]>([]);
  private readonly _error = signal<string | null>(null);

  readonly transactions = this._transactions.asReadonly();
  readonly error = this._error.asReadonly();

  /** Load all transactions from API */
  async loadTransactions(): Promise<void> {
    try {
      this._error.set(null);
      const data = await this.repo.getAll();
      this._transactions.set(data);
    } catch {
      this._error.set('No se pudieron cargar las transacciones.');
    }
  }

  /** Persist a new transaction to the API and update local state */
  async addTransaction(transaction: Transaction): Promise<void> {
    const saved = await this.repo.create(transaction);
    this._transactions.update(list => [...list, saved]);
  }

  clearError(): void {
    this._error.set(null);
  }
}
