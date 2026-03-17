import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { UsersClassicComponent } from './users-classic.component';

describe('UsersClassicComponent', () => {
  let component: UsersClassicComponent;
  let fixture: ComponentFixture<UsersClassicComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UsersClassicComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    })
    .compileComponents();

    fixture = TestBed.createComponent(UsersClassicComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
