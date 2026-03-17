import { TestBed } from '@angular/core/testing';
import { LoadingService } from './loading.service';

describe('LoadingService', () => {
  let service: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoadingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start with loading = false', () => {
    expect(service.loading()).toBeFalse();
  });

  it('should set loading to true when show() is called', () => {
    service.show();
    expect(service.loading()).toBeTrue();
  });

  it('should set loading to false when hide() is called', () => {
    service.show();
    service.hide();
    expect(service.loading()).toBeFalse();
  });

  it('should handle multiple show/hide cycles', () => {
    service.show();
    expect(service.loading()).toBeTrue();
    service.hide();
    expect(service.loading()).toBeFalse();
    service.show();
    expect(service.loading()).toBeTrue();
  });
});
