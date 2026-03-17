import { TestBed } from '@angular/core/testing';
import { FundsStore } from './funds.store';
import { FundsRepository } from '../data/funds.repository';
import { PortfolioStore } from '../../portfolio/state/portfolio.store';
import { TransactionsStore } from '../../transactions/state/transactions.store';
import { Fund } from '../domain/fund.model';

describe('FundsStore', () => {
  let store: FundsStore;
  let repoSpy: jasmine.SpyObj<FundsRepository>;
  let portfolioStoreSpy: jasmine.SpyObj<PortfolioStore>;
  let transactionsStoreSpy: jasmine.SpyObj<TransactionsStore>;

  const mockFunds: Fund[] = [
    { id: 1, name: 'FPV_BTG_PACTUAL_RECAUDADORA', minAmount: 75000, category: 'FPV' },
    { id: 2, name: 'DEUDAPRIVADA', minAmount: 50000, category: 'FIC' },
    { id: 3, name: 'FDO-ACCIONES', minAmount: 250000, category: 'FIC' },
  ];

  beforeEach(() => {
    repoSpy = jasmine.createSpyObj('FundsRepository', ['getAll']);
    transactionsStoreSpy = jasmine.createSpyObj('TransactionsStore', ['addTransaction']);
    portfolioStoreSpy = jasmine.createSpyObj('PortfolioStore', ['updateBalance'], {
      balance: jasmine.createSpy('balance').and.returnValue(500000),
      user: jasmine.createSpy('user').and.returnValue({ id: 1, balance: 500000, notificationMethod: 'email' as const }),
    });

    TestBed.configureTestingModule({
      providers: [
        FundsStore,
        { provide: FundsRepository, useValue: repoSpy },
        { provide: PortfolioStore, useValue: portfolioStoreSpy },
        { provide: TransactionsStore, useValue: transactionsStoreSpy },
      ],
    });

    store = TestBed.inject(FundsStore);
  });

  it('should be created', () => {
    expect(store).toBeTruthy();
  });

  it('should start with empty funds and no subscriptions', () => {
    expect(store.funds()).toEqual([]);
    expect(store.subscribedFundIds().size).toBe(0);
    expect(store.subscribedFunds()).toEqual([]);
  });

  describe('loadFunds()', () => {
    it('should load funds from repository', async () => {
      repoSpy.getAll.and.resolveTo(mockFunds);

      await store.loadFunds();

      expect(store.funds()).toEqual(mockFunds);
      expect(store.error()).toBeNull();
    });

    it('should set error on failure', async () => {
      repoSpy.getAll.and.rejectWith(new Error('Network error'));

      await store.loadFunds();

      expect(store.error()).toBeTruthy();
    });
  });

  describe('subscribe()', () => {
    beforeEach(async () => {
      repoSpy.getAll.and.resolveTo(mockFunds);
      await store.loadFunds();
      transactionsStoreSpy.addTransaction.and.resolveTo();
      portfolioStoreSpy.updateBalance.and.resolveTo();
    });

    it('should subscribe to a fund successfully', async () => {
      const result = await store.subscribe(mockFunds[0], 'email');

      expect(result).toBeTrue();
      expect(store.subscribedFundIds().has(1)).toBeTrue();
      expect(store.error()).toBeNull();
      expect(transactionsStoreSpy.addTransaction).toHaveBeenCalledWith(
        jasmine.objectContaining({
          fundId: 1,
          type: 'apertura',
          amount: 75000,
          notificationMethod: 'email',
        })
      );
      expect(portfolioStoreSpy.updateBalance).toHaveBeenCalledWith(425000);
    });

    it('should reject duplicate subscription', async () => {
      await store.subscribe(mockFunds[0], 'email');

      const result = await store.subscribe(mockFunds[0], 'email');

      expect(result).toBeFalse();
      expect(store.error()).toContain('Ya estás suscrito');
    });

    it('should reject when balance is insufficient', async () => {
      (portfolioStoreSpy.balance as jasmine.Spy).and.returnValue(10000);

      const result = await store.subscribe(mockFunds[2], 'sms');

      expect(result).toBeFalse();
      expect(store.error()).toContain('No tiene saldo disponible');
    });

    it('should set error if API call fails during subscription', async () => {
      transactionsStoreSpy.addTransaction.and.rejectWith(new Error('API error'));

      const result = await store.subscribe(mockFunds[0], 'email');

      expect(result).toBeFalse();
      expect(store.error()).toContain('Error al suscribirse');
    });
  });

  describe('unsubscribe()', () => {
    beforeEach(async () => {
      repoSpy.getAll.and.resolveTo(mockFunds);
      await store.loadFunds();
      transactionsStoreSpy.addTransaction.and.resolveTo();
      portfolioStoreSpy.updateBalance.and.resolveTo();
      await store.subscribe(mockFunds[0], 'email');
    });

    it('should cancel subscription successfully', async () => {
      const result = await store.unsubscribe(mockFunds[0]);

      expect(result).toBeTrue();
      expect(store.subscribedFundIds().has(1)).toBeFalse();
      expect(transactionsStoreSpy.addTransaction).toHaveBeenCalledWith(
        jasmine.objectContaining({ fundId: 1, type: 'cancelación' })
      );
    });

    it('should reject cancellation if not subscribed', async () => {
      const result = await store.unsubscribe(mockFunds[1]);

      expect(result).toBeFalse();
      expect(store.error()).toContain('No estás suscrito');
    });

    it('should set error if API call fails during cancellation', async () => {
      transactionsStoreSpy.addTransaction.and.rejectWith(new Error('API error'));

      const result = await store.unsubscribe(mockFunds[0]);

      expect(result).toBeFalse();
      expect(store.error()).toContain('Error al cancelar');
    });
  });

  describe('subscribedFunds (computed)', () => {
    it('should return only subscribed funds', async () => {
      repoSpy.getAll.and.resolveTo(mockFunds);
      await store.loadFunds();
      transactionsStoreSpy.addTransaction.and.resolveTo();
      portfolioStoreSpy.updateBalance.and.resolveTo();

      await store.subscribe(mockFunds[0], 'email');
      await store.subscribe(mockFunds[1], 'sms');

      const subscribed = store.subscribedFunds();
      expect(subscribed.length).toBe(2);
      expect(subscribed.map(f => f.id)).toEqual([1, 2]);
    });
  });

  describe('clearError()', () => {
    it('should reset error to null', async () => {
      repoSpy.getAll.and.rejectWith(new Error('fail'));
      await store.loadFunds();
      expect(store.error()).toBeTruthy();

      store.clearError();
      expect(store.error()).toBeNull();
    });
  });
});
