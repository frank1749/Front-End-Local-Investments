import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TransactionsRepository } from './transactions.repository';
import { Transaction } from '../domain/transaction.model';

describe('TransactionsRepository', () => {
  let repo: TransactionsRepository;
  let httpTesting: HttpTestingController;

  const mockTransaction: Transaction = {
    id: 1,
    fundId: 1,
    fundName: 'FPV_BTG_PACTUAL_RECAUDADORA',
    type: 'apertura',
    amount: 75000,
    date: '2026-03-16T10:00:00.000Z',
    notificationMethod: 'email',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    repo = TestBed.inject(TransactionsRepository);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('should be created', () => {
    expect(repo).toBeTruthy();
  });

  it('getAll() should fetch transactions from /api/transactions', async () => {
    const promise = repo.getAll();
    const req = httpTesting.expectOne('/api/transactions');
    expect(req.request.method).toBe('GET');
    req.flush([mockTransaction]);

    const result = await promise;
    expect(result).toEqual([mockTransaction]);
  });

  it('create() should POST a new transaction', async () => {
    const newTx: Transaction = { ...mockTransaction, id: undefined };
    const promise = repo.create(newTx);

    const req = httpTesting.expectOne('/api/transactions');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newTx);
    req.flush(mockTransaction);

    const result = await promise;
    expect(result).toEqual(mockTransaction);
  });
});
