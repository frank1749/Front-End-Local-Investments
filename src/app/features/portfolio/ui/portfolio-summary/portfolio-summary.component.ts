import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { PortfolioStore } from '../../state/portfolio.store';
import { FundsStore } from '../../../funds/state/funds.store';
import { NotificationBannerComponent } from '../../../../shared/components/notification-banner/notification-banner.component';

@Component({
  selector: 'app-portfolio-summary',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatListModule,
    MatDividerModule,
    NotificationBannerComponent,
  ],
  templateUrl: './portfolio-summary.component.html',
  styleUrls: ['./portfolio-summary.component.css'],
})
export class PortfolioSummaryComponent implements OnInit {
  private readonly portfolioStore = inject(PortfolioStore);
  private readonly fundsStore = inject(FundsStore);

  readonly balance = this.portfolioStore.formattedBalance;
  readonly error = this.portfolioStore.error;
  readonly subscribedFunds = this.fundsStore.subscribedFunds;

  ngOnInit(): void {
    this.portfolioStore.loadUser();
    this.fundsStore.loadFunds();
  }

  dismissError(): void {
    this.portfolioStore.clearError();
  }
}
