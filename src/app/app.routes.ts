import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'funds', pathMatch: 'full' },
  {
    path: 'funds',
    loadComponent: () =>
      import('./features/funds/ui/funds-list/funds-list.component').then(m => m.FundsListComponent),
  },
  {
    path: 'transactions',
    loadComponent: () =>
      import('./features/transactions/ui/transaction-history/transaction-history.component').then(m => m.TransactionHistoryComponent),
  },
  {
    path: 'portfolio',
    loadComponent: () =>
      import('./features/portfolio/ui/portfolio-summary/portfolio-summary.component').then(m => m.PortfolioSummaryComponent),
  },
  { path: '**', redirectTo: 'funds' },
];
