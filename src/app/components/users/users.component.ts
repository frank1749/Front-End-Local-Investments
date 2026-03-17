import { Component, computed, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UsersService } from '../../services/users.service';

// ✅ Importaciones Material standalone
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    MatCardModule, 
    MatListModule, 
    MatButtonModule, 
    MatIconModule
  ],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})

export class UsersComponent {
  private usersService = inject(UsersService);
  users = this.usersService.users;

  // ✅ computed: count users
  totalUsers = computed(() => this.users().length);

  constructor() {
    // ✅ effect: log to console when users change
    effect(() => {
      console.log('Users updated:', this.users().length);
    });
  }

}
