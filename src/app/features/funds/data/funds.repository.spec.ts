import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { FundsRepository } from './funds.repository';
import { Fund } from '../domain/fund.model';

describe('FundsRepository', () => {
  let repo: FundsRepository;
  let httpTesting: HttpTestingController;

  const mockFunds: Fund[] = [
    { id: 1, name: 'FPV_BTG_PACTUAL_RECAUDADORA', minAmount: 75000, category: 'FPV' },
    { id: 2, name: 'DEUDAPRIVADA', minAmount: 50000, category: 'FIC' },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    repo = TestBed.inject(FundsRepository);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('should be created', () => {
    expect(repo).toBeTruthy();
  });

  it('getAll() should fetch funds from /api/funds', async () => {
    const promise = repo.getAll();
    const req = httpTesting.expectOne('/api/funds');
    expect(req.request.method).toBe('GET');
    req.flush(mockFunds);

    const result = await promise;
    expect(result).toEqual(mockFunds);
  });

  it('getById() should fetch a single fund by ID', async () => {
    const promise = repo.getById(1);
    const req = httpTesting.expectOne('/api/funds/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockFunds[0]);

    const result = await promise;
    expect(result).toEqual(mockFunds[0]);
  });
});
