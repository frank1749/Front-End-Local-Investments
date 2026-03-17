import { Injectable, Signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  website: string;
  username: string;
}

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private readonly apiUrl = 'https://jsonplaceholder.typicode.com/users';
  private http = inject(HttpClient);
  users!: Signal<User[]>;

  constructor() {
    this.users = toSignal(this.http.get<User[]>(this.apiUrl), { initialValue: [] });
  }

  getUsersClassic() {
    return this.http.get<User[]>(this.apiUrl);
  }
}
