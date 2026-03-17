import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FundsStore } from '../../state/funds.store';
import { PortfolioStore } from '../../../portfolio/state/portfolio.store';
import { Fund } from '../../domain/fund.model';
import { FundSubscribeDialogComponent } from '../fund-subscribe-dialog/fund-subscribe-dialog.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { NotificationBannerComponent } from '../../../../shared/components/notification-banner/notification-banner.component';

@Component({
  selector: 'app-funds-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
    NotificationBannerComponent,
  ],
  templateUrl: './funds-list.component.html',
  styleUrls: ['./funds-list.component.css'],
})
export class FundsListComponent implements OnInit {
  private readonly fundsStore = inject(FundsStore);
  private readonly portfolioStore = inject(PortfolioStore);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly funds = this.fundsStore.funds;
  readonly error = this.fundsStore.error;
  readonly subscribedFundIds = this.fundsStore.subscribedFundIds;
  readonly balance = this.portfolioStore.formattedBalance;

  ngOnInit(): void {
    this.fundsStore.loadFunds();
    this.portfolioStore.loadUser();
  }

  /** Check if a fund is already subscribed */
  isSubscribed(fundId: number): boolean {
    return this.subscribedFundIds().has(fundId);
  }

  /** Open subscription dialog */
  openSubscribeDialog(fund: Fund): void {
    const dialogRef = this.dialog.open(FundSubscribeDialogComponent, {
      width: '400px',
      data: { fund },
    });

    dialogRef.afterClosed().subscribe(async (result: { notificationMethod: 'email' | 'sms' } | undefined) => {
      if (!result) return;

      const success = await this.fundsStore.subscribe(fund, result.notificationMethod);
      if (success) {
        this.snackBar.open(
          `Suscripción exitosa al fondo "${fund.name}". Notificación por ${result.notificationMethod}.`,
          'Cerrar',
          { duration: 4000 }
        );
      }
    });
  }

  /** Cancel subscription with confirmation */
  confirmUnsubscribe(fund: Fund): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '360px',
      data: {
        title: 'Cancelar suscripción',
        message: `¿Está seguro que desea cancelar su suscripción al fondo "${fund.name}"? Se le devolverán $${fund.minAmount.toLocaleString('es-CO')}.`,
      },
    });

    dialogRef.afterClosed().subscribe(async (confirmed: boolean) => {
      if (!confirmed) return;

      const success = await this.fundsStore.unsubscribe(fund);
      if (success) {
        this.snackBar.open(
          `Suscripción al fondo "${fund.name}" cancelada. Monto devuelto.`,
          'Cerrar',
          { duration: 4000 }
        );
      }
    });
  }

  dismissError(): void {
    this.fundsStore.clearError();
  }
}
