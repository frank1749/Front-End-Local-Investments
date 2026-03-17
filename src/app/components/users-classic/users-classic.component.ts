import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UsersService } from '../../services/users.service';

@Component({
  selector: 'app-users-classic',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './users-classic.component.html',
  styleUrls: ['./users-classic.component.css']
})
export class UsersClassicComponent implements OnInit {
  private usersService = inject(UsersService);
  users: any[] = [];

  ngOnInit() {
    // Use subscribe (RxJS) for getting users
    this.usersService.getUsersClassic().subscribe({
      next: (data) => (this.users = data),
      error: (err) => console.error('Error fetching users:', err)
    });
  }
}
