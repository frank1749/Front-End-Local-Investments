import { TestBed } from '@angular/core/testing';
import { PortfolioStore } from './portfolio.store';
import { PortfolioRepository } from '../data/portfolio.repository';
import { User } from '../domain/user.model';

describe('PortfolioStore', () => {
  let store: PortfolioStore;
  let repoSpy: jasmine.SpyObj<PortfolioRepository>;

  const mockUser: User = { id: 1, balance: 500000, notificationMethod: 'email' };

  beforeEach(() => {
    repoSpy = jasmine.createSpyObj('PortfolioRepository', ['getUser', 'updateUser']);

    TestBed.configureTestingModule({
      providers: [
        PortfolioStore,
        { provide: PortfolioRepository, useValue: repoSpy },
      ],
    });

    store = TestBed.inject(PortfolioStore);
  });

  it('should be created', () => {
    expect(store).toBeTruthy();
  });

  it('should start with balance 0 and null user', () => {
    expect(store.balance()).toBe(0);
    expect(store.user()).toBeNull();
  });

  it('should format balance as COP currency', () => {
    expect(store.formattedBalance()).toContain('$');
  });

  describe('loadUser()', () => {
    it('should load user and set balance', async () => {
      repoSpy.getUser.and.resolveTo(mockUser);

      await store.loadUser();

      expect(store.user()).toEqual(mockUser);
      expect(store.balance()).toBe(500000);
      expect(store.error()).toBeNull();
    });

    it('should set error when load fails', async () => {
      repoSpy.getUser.and.rejectWith(new Error('Network error'));

      await store.loadUser();

      expect(store.error()).toBeTruthy();
      expect(store.user()).toBeNull();
    });
  });

  describe('updateBalance()', () => {
    it('should update balance via API and locally', async () => {
      repoSpy.getUser.and.resolveTo(mockUser);
      await store.loadUser();

      const updatedUser = { ...mockUser, balance: 425000 };
      repoSpy.updateUser.and.resolveTo(updatedUser);

      await store.updateBalance(425000);

      expect(store.balance()).toBe(425000);
      expect(repoSpy.updateUser).toHaveBeenCalledWith(
        jasmine.objectContaining({ balance: 425000 })
      );
    });

    it('should do nothing if user is not loaded', async () => {
      await store.updateBalance(100000);
      expect(repoSpy.updateUser).not.toHaveBeenCalled();
    });
  });

  describe('clearError()', () => {
    it('should clear the error signal', async () => {
      repoSpy.getUser.and.rejectWith(new Error('fail'));
      await store.loadUser();
      expect(store.error()).toBeTruthy();

      store.clearError();
      expect(store.error()).toBeNull();
    });
  });
});
