import { computed, inject, Injectable, signal } from '@angular/core';
import { Fund } from '../domain/fund.model';
import { FundsRepository } from '../data/funds.repository';
import { Transaction } from '../../transactions/domain/transaction.model';
import { PortfolioStore } from '../../portfolio/state/portfolio.store';
import { TransactionsStore } from '../../transactions/state/transactions.store';

/** Signal-based store for funds feature */
@Injectable({ providedIn: 'root' })
export class FundsStore {
  private readonly repo = inject(FundsRepository);
  private readonly portfolioStore = inject(PortfolioStore);
  private readonly transactionsStore = inject(TransactionsStore);

  // State signals
  private readonly _funds = signal<Fund[]>([]);
  private readonly _subscribedFundIds = signal<Set<number>>(new Set());
  private readonly _error = signal<string | null>(null);

  // Public read-only signals
  readonly funds = this._funds.asReadonly();
  readonly error = this._error.asReadonly();
  readonly subscribedFundIds = this._subscribedFundIds.asReadonly();

  /** Computed: list of funds the user is subscribed to */
  readonly subscribedFunds = computed(() => {
    const ids = this._subscribedFundIds();
    return this._funds().filter(f => ids.has(f.id));
  });

  /** Load all funds from API */
  async loadFunds(): Promise<void> {
    try {
      this._error.set(null);
      const funds = await this.repo.getAll();
      this._funds.set(funds);
    } catch {
      this._error.set('No se pudieron cargar los fondos. Intente de nuevo.');
    }
  }

  /** Subscribe the user to a fund */
  async subscribe(fund: Fund, notificationMethod: 'email' | 'sms'): Promise<boolean> {
    // Validate: already subscribed
    if (this._subscribedFundIds().has(fund.id)) {
      this._error.set(`Ya estás suscrito al fondo "${fund.name}".`);
      return false;
    }

    // Validate: sufficient balance
    const balance = this.portfolioStore.balance();
    if (balance < fund.minAmount) {
      this._error.set(
        `No tiene saldo disponible para vincularse al fondo ${fund.name}. Saldo actual: $${balance.toLocaleString('es-CO')}, monto mínimo: $${fund.minAmount.toLocaleString('es-CO')}.`
      );
      return false;
    }

    try {
      this._error.set(null);

      // Create transaction record
      const transaction: Transaction = {
        fundId: fund.id,
        fundName: fund.name,
        type: 'apertura',
        amount: fund.minAmount,
        date: new Date().toISOString(),
        notificationMethod,
      };

      await this.transactionsStore.addTransaction(transaction);
      await this.portfolioStore.updateBalance(balance - fund.minAmount);

      // Update local subscribed set
      this._subscribedFundIds.update(ids => {
        const next = new Set(ids);
        next.add(fund.id);
        return next;
      });

      return true;
    } catch {
      this._error.set('Error al suscribirse al fondo. Intente de nuevo.');
      return false;
    }
  }

  /** Cancel subscription to a fund */
  async unsubscribe(fund: Fund): Promise<boolean> {
    if (!this._subscribedFundIds().has(fund.id)) {
      this._error.set(`No estás suscrito al fondo "${fund.name}".`);
      return false;
    }

    try {
      this._error.set(null);
      const balance = this.portfolioStore.balance();

      const transaction: Transaction = {
        fundId: fund.id,
        fundName: fund.name,
        type: 'cancelación',
        amount: fund.minAmount,
        date: new Date().toISOString(),
        notificationMethod: this.portfolioStore.user()?.notificationMethod ?? 'email',
      };

      await this.transactionsStore.addTransaction(transaction);
      await this.portfolioStore.updateBalance(balance + fund.minAmount);

      this._subscribedFundIds.update(ids => {
        const next = new Set(ids);
        next.delete(fund.id);
        return next;
      });

      return true;
    } catch {
      this._error.set('Error al cancelar la suscripción. Intente de nuevo.');
      return false;
    }
  }

  clearError(): void {
    this._error.set(null);
  }
}
