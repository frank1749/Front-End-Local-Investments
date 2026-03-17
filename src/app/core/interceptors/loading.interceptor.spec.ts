import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { loadingInterceptor } from './loading.interceptor';
import { LoadingService } from '../services/loading.service';

describe('loadingInterceptor', () => {
  let httpClient: HttpClient;
  let httpTesting: HttpTestingController;
  let loadingService: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([loadingInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    httpClient = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
    loadingService = TestBed.inject(LoadingService);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should set loading to true while request is in flight', () => {
    expect(loadingService.loading()).toBeFalse();

    httpClient.get('/api/test').subscribe();

    expect(loadingService.loading()).toBeTrue();

    httpTesting.expectOne('/api/test').flush({});

    expect(loadingService.loading()).toBeFalse();
  });

  it('should set loading to false when request fails', () => {
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    httpClient.get('/api/test').subscribe({ error: () => {} });

    expect(loadingService.loading()).toBeTrue();

    httpTesting.expectOne('/api/test').error(new ProgressEvent('error'));

    expect(loadingService.loading()).toBeFalse();
  });
});
