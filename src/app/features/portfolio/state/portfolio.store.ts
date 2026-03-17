import { inject, Injectable, signal, computed } from '@angular/core';
import { User } from '../domain/user.model';
import { PortfolioRepository } from '../data/portfolio.repository';

/** Signal-based store for portfolio/user feature */
@Injectable({ providedIn: 'root' })
export class PortfolioStore {
  private readonly repo = inject(PortfolioRepository);

  private readonly _user = signal<User | null>(null);
  private readonly _error = signal<string | null>(null);

  readonly user = this._user.asReadonly();
  readonly error = this._error.asReadonly();

  /** Computed balance — returns 0 if user not loaded yet */
  readonly balance = computed(() => this._user()?.balance ?? 0);

  /** Formatted balance for display */
  readonly formattedBalance = computed(() => {
    const b = this.balance();
    return `$${b.toLocaleString('es-CO')}`;
  });

  /** Load user data from API */
  async loadUser(): Promise<void> {
    try {
      this._error.set(null);
      const user = await this.repo.getUser();
      this._user.set(user);
    } catch {
      this._error.set('No se pudo cargar la información del usuario.');
    }
  }

  /** Update user balance on the API and locally */
  async updateBalance(newBalance: number): Promise<void> {
    const current = this._user();
    if (!current) return;

    const updated = await this.repo.updateUser({ ...current, balance: newBalance });
    this._user.set(updated);
  }

  clearError(): void {
    this._error.set(null);
  }
}
