import { TestBed } from '@angular/core/testing';
import { TransactionsStore } from './transactions.store';
import { TransactionsRepository } from '../data/transactions.repository';
import { Transaction } from '../domain/transaction.model';

describe('TransactionsStore', () => {
  let store: TransactionsStore;
  let repoSpy: jasmine.SpyObj<TransactionsRepository>;

  const mockTx: Transaction = {
    id: 1,
    fundId: 1,
    fundName: 'FPV_BTG_PACTUAL_RECAUDADORA',
    type: 'apertura',
    amount: 75000,
    date: '2026-03-16T10:00:00.000Z',
    notificationMethod: 'email',
  };

  beforeEach(() => {
    repoSpy = jasmine.createSpyObj('TransactionsRepository', ['getAll', 'create']);

    TestBed.configureTestingModule({
      providers: [
        TransactionsStore,
        { provide: TransactionsRepository, useValue: repoSpy },
      ],
    });

    store = TestBed.inject(TransactionsStore);
  });

  it('should be created', () => {
    expect(store).toBeTruthy();
  });

  it('should start with empty transactions', () => {
    expect(store.transactions()).toEqual([]);
  });

  describe('loadTransactions()', () => {
    it('should load transactions from repository', async () => {
      repoSpy.getAll.and.resolveTo([mockTx]);

      await store.loadTransactions();

      expect(store.transactions()).toEqual([mockTx]);
      expect(store.error()).toBeNull();
    });

    it('should set error on failure', async () => {
      repoSpy.getAll.and.rejectWith(new Error('Network error'));

      await store.loadTransactions();

      expect(store.error()).toBeTruthy();
      expect(store.transactions()).toEqual([]);
    });
  });

  describe('addTransaction()', () => {
    it('should persist and add transaction to local state', async () => {
      const newTx: Transaction = { ...mockTx, id: undefined };
      repoSpy.create.and.resolveTo(mockTx);

      await store.addTransaction(newTx);

      expect(store.transactions().length).toBe(1);
      expect(store.transactions()[0]).toEqual(mockTx);
      expect(repoSpy.create).toHaveBeenCalledWith(newTx);
    });

    it('should append to existing transactions', async () => {
      repoSpy.getAll.and.resolveTo([mockTx]);
      await store.loadTransactions();

      const secondTx: Transaction = { ...mockTx, id: 2, fundId: 2, fundName: 'DEUDAPRIVADA' };
      repoSpy.create.and.resolveTo(secondTx);
      await store.addTransaction(secondTx);

      expect(store.transactions().length).toBe(2);
    });
  });

  describe('clearError()', () => {
    it('should clear the error signal', async () => {
      repoSpy.getAll.and.rejectWith(new Error('fail'));
      await store.loadTransactions();
      expect(store.error()).toBeTruthy();

      store.clearError();
      expect(store.error()).toBeNull();
    });
  });
});
