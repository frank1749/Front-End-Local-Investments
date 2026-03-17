import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Transaction } from '../domain/transaction.model';

/** HTTP data access for transactions */
@Injectable({ providedIn: 'root' })
export class TransactionsRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/transactions';

  /** Fetch all transactions */
  getAll(): Promise<Transaction[]> {
    return firstValueFrom(this.http.get<Transaction[]>(this.baseUrl));
  }

  /** Create a new transaction */
  create(transaction: Transaction): Promise<Transaction> {
    return firstValueFrom(this.http.post<Transaction>(this.baseUrl, transaction));
  }
}
