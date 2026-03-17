import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { TransactionsStore } from '../../state/transactions.store';
import { NotificationBannerComponent } from '../../../../shared/components/notification-banner/notification-banner.component';

@Component({
  selector: 'app-transaction-history',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    NotificationBannerComponent,
  ],
  templateUrl: './transaction-history.component.html',
  styleUrls: ['./transaction-history.component.css'],
})
export class TransactionHistoryComponent implements OnInit {
  private readonly transactionsStore = inject(TransactionsStore);

  readonly transactions = this.transactionsStore.transactions;
  readonly error = this.transactionsStore.error;
  readonly displayedColumns = ['type', 'fundName', 'amount', 'date', 'notificationMethod'];

  ngOnInit(): void {
    this.transactionsStore.loadTransactions();
  }

  dismissError(): void {
    this.transactionsStore.clearError();
  }
}
