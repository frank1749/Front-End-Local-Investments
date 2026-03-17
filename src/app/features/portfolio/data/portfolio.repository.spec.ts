import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PortfolioRepository } from './portfolio.repository';
import { User } from '../domain/user.model';

describe('PortfolioRepository', () => {
  let repo: PortfolioRepository;
  let httpTesting: HttpTestingController;

  const mockUser: User = { id: 1, balance: 500000, notificationMethod: 'email' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    repo = TestBed.inject(PortfolioRepository);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('should be created', () => {
    expect(repo).toBeTruthy();
  });

  it('getUser() should fetch user from /api/user', async () => {
    const promise = repo.getUser();
    const req = httpTesting.expectOne('/api/user');
    expect(req.request.method).toBe('GET');
    req.flush(mockUser);

    const result = await promise;
    expect(result).toEqual(mockUser);
  });

  it('updateUser() should PATCH user data', async () => {
    const updated = { ...mockUser, balance: 425000 };
    const promise = repo.updateUser(updated);

    const req = httpTesting.expectOne('/api/user');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual(updated);
    req.flush(updated);

    const result = await promise;
    expect(result.balance).toBe(425000);
  });
});
