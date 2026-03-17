import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-notification-banner',
  standalone: true,
  imports: [MatIconModule, MatButtonModule],
  templateUrl: './notification-banner.component.html',
  styleUrl: './notification-banner.component.css',
})
export class NotificationBannerComponent {
  @Input({ required: true }) message!: string;
  @Input() type: 'error' | 'success' | 'info' = 'info';
  @Output() dismissed = new EventEmitter<void>();
}
