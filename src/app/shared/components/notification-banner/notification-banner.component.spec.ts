import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationBannerComponent } from './notification-banner.component';
import { By } from '@angular/platform-browser';

describe('NotificationBannerComponent', () => {
  let fixture: ComponentFixture<NotificationBannerComponent>;
  let component: NotificationBannerComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationBannerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationBannerComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    component.message = 'Test';
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should display the message text', () => {
    component.message = 'Saldo insuficiente';
    fixture.detectChanges();

    const messageEl = fixture.debugElement.query(By.css('.banner-message'));
    expect(messageEl.nativeElement.textContent).toContain('Saldo insuficiente');
  });

  it('should apply error CSS class when type is error', () => {
    component.message = 'Error occurred';
    component.type = 'error';
    fixture.detectChanges();

    const bannerEl = fixture.debugElement.query(By.css('.banner'));
    expect(bannerEl.nativeElement.classList).toContain('error');
  });

  it('should apply success CSS class when type is success', () => {
    component.message = 'Done!';
    component.type = 'success';
    fixture.detectChanges();

    const bannerEl = fixture.debugElement.query(By.css('.banner'));
    expect(bannerEl.nativeElement.classList).toContain('success');
  });

  it('should emit dismissed when close button is clicked', () => {
    component.message = 'Dismissable';
    fixture.detectChanges();

    spyOn(component.dismissed, 'emit');
    const closeBtn = fixture.debugElement.query(By.css('button'));
    closeBtn.nativeElement.click();

    expect(component.dismissed.emit).toHaveBeenCalled();
  });
});
