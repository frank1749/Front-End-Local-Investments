import { ComponentFixture, TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { signal } from '@angular/core';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { FundsListComponent } from './funds-list.component';
import { FundsStore } from '../../state/funds.store';
import { PortfolioStore } from '../../../portfolio/state/portfolio.store';
import { Fund } from '../../domain/fund.model';

describe('FundsListComponent', () => {
  let fixture: ComponentFixture<FundsListComponent>;
  let component: FundsListComponent;
  // Both services are resolved from the component's element injector (MatDialogModule/MatSnackBarModule in component imports)
  let dialog: MatDialog;
  let snackBarOpenSpy: jasmine.Spy;

  const mockFunds: Fund[] = [
    { id: 1, name: 'FPV_BTG_PACTUAL_RECAUDADORA', minAmount: 75000, category: 'FPV' },
    { id: 2, name: 'DEUDAPRIVADA', minAmount: 50000, category: 'FIC' },
  ];

  // Writable signals for test control
  const fundsSignal = signal<Fund[]>([]);
  const errorSignal = signal<string | null>(null);
  const subscribedIdsSignal = signal<Set<number>>(new Set());
  const balanceSignal = signal('$500.000');

  let fundsStoreSpy: Pick<FundsStore, 'funds' | 'error' | 'subscribedFundIds' | 'loadFunds' | 'subscribe' | 'unsubscribe' | 'clearError'>;
  let portfolioStoreSpy: Pick<PortfolioStore, 'formattedBalance' | 'loadUser'>;

  beforeEach(async () => {
    // Reset signals
    fundsSignal.set([]);
    errorSignal.set(null);
    subscribedIdsSignal.set(new Set());
    balanceSignal.set('$500.000');

    fundsStoreSpy = {
      funds: fundsSignal.asReadonly(),
      error: errorSignal.asReadonly(),
      subscribedFundIds: subscribedIdsSignal.asReadonly(),
      loadFunds: jasmine.createSpy('loadFunds').and.resolveTo(),
      subscribe: jasmine.createSpy('subscribe'),
      unsubscribe: jasmine.createSpy('unsubscribe'),
      clearError: jasmine.createSpy('clearError'),
    };

    portfolioStoreSpy = {
      formattedBalance: balanceSignal.asReadonly(),
      loadUser: jasmine.createSpy('loadUser').and.resolveTo(),
    };

    await TestBed.configureTestingModule({
      imports: [FundsListComponent, NoopAnimationsModule, MatDialogModule],
      providers: [
        { provide: FundsStore, useValue: fundsStoreSpy },
        { provide: PortfolioStore, useValue: portfolioStoreSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FundsListComponent);
    component = fixture.componentInstance;

    // Get services from the component's element injector (where MatDialogModule/MatSnackBarModule register them)
    dialog = fixture.componentRef.injector.get(MatDialog);
    const snackBar = fixture.componentRef.injector.get(MatSnackBar);
    snackBarOpenSpy = spyOn(snackBar, 'open');
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should call loadFunds and loadUser on init', () => {
    fixture.detectChanges();
    expect(fundsStoreSpy.loadFunds).toHaveBeenCalled();
    expect(portfolioStoreSpy.loadUser).toHaveBeenCalled();
  });

  it('should display balance', () => {
    fixture.detectChanges();
    const balanceEl = fixture.debugElement.query(By.css('.balance-display'));
    expect(balanceEl.nativeElement.textContent).toContain('$500.000');
  });

  it('should render fund cards', () => {
    fundsSignal.set(mockFunds);
    fixture.detectChanges();

    const cards = fixture.debugElement.queryAll(By.css('.fund-card'));
    expect(cards.length).toBe(2);
  });

  it('should display fund names', () => {
    fundsSignal.set(mockFunds);
    fixture.detectChanges();

    const names = fixture.debugElement.queryAll(By.css('.fund-name'));
    expect(names[0].nativeElement.textContent).toContain('FPV_BTG_PACTUAL_RECAUDADORA');
    expect(names[1].nativeElement.textContent).toContain('DEUDAPRIVADA');
  });

  it('should show subscribe button for non-subscribed funds', () => {
    fundsSignal.set(mockFunds);
    fixture.detectChanges();

    const buttons = fixture.debugElement.queryAll(By.css('.action-btn'));
    expect(buttons.length).toBe(2);
    expect(buttons[0].nativeElement.textContent).toContain('Suscribirse');
  });

  it('should show cancel button for subscribed funds', () => {
    fundsSignal.set(mockFunds);
    subscribedIdsSignal.set(new Set([1]));
    fixture.detectChanges();

    const buttons = fixture.debugElement.queryAll(By.css('.action-btn'));
    const cancelBtn = buttons.find(b => b.nativeElement.textContent.includes('Cancelar'));
    expect(cancelBtn).toBeTruthy();
  });

  it('should show category badges', () => {
    fundsSignal.set(mockFunds);
    fixture.detectChanges();

    const badges = fixture.debugElement.queryAll(By.css('.card-badge'));
    expect(badges[0].nativeElement.textContent.trim()).toBe('FPV');
    expect(badges[0].nativeElement.classList).toContain('fpv');
    expect(badges[1].nativeElement.textContent.trim()).toBe('FIC');
    expect(badges[1].nativeElement.classList).toContain('fic');
  });

  it('isSubscribed should check subscribedFundIds', () => {
    subscribedIdsSignal.set(new Set([1]));
    expect(component.isSubscribed(1)).toBeTrue();
    expect(component.isSubscribed(2)).toBeFalse();
  });

  it('should open subscribe dialog on click', () => {
    fundsSignal.set(mockFunds);
    fixture.detectChanges();

    spyOn(dialog, 'open').and.returnValue({ afterClosed: () => of(undefined) } as unknown as MatDialogRef<unknown>);

    component.openSubscribeDialog(mockFunds[0]);

    expect(dialog.open).toHaveBeenCalled();
  });

  it('should call store.subscribe when dialog returns result', fakeAsync(() => {
    (fundsStoreSpy.subscribe as jasmine.Spy).and.resolveTo(true);
    spyOn(dialog, 'open').and.returnValue({
      afterClosed: () => of({ notificationMethod: 'email' }),
    } as unknown as MatDialogRef<unknown>);

    component.openSubscribeDialog(mockFunds[0]);
    tick();
    flush();

    expect(fundsStoreSpy.subscribe).toHaveBeenCalledWith(mockFunds[0], 'email');
    expect(snackBarOpenSpy).toHaveBeenCalled();
  }));

  it('should open confirm dialog on unsubscribe click', () => {
    spyOn(dialog, 'open').and.returnValue({ afterClosed: () => of(false) } as unknown as MatDialogRef<unknown>);

    component.confirmUnsubscribe(mockFunds[0]);

    expect(dialog.open).toHaveBeenCalled();
  });

  it('should call store.unsubscribe when confirmed', fakeAsync(() => {
    (fundsStoreSpy.unsubscribe as jasmine.Spy).and.resolveTo(true);
    spyOn(dialog, 'open').and.returnValue({ afterClosed: () => of(true) } as unknown as MatDialogRef<unknown>);

    component.confirmUnsubscribe(mockFunds[0]);
    tick();
    flush();

    expect(fundsStoreSpy.unsubscribe).toHaveBeenCalledWith(mockFunds[0]);
    expect(snackBarOpenSpy).toHaveBeenCalled();
  }));

  it('dismissError should call store.clearError', () => {
    component.dismissError();
    expect(fundsStoreSpy.clearError).toHaveBeenCalled();
  });
});
