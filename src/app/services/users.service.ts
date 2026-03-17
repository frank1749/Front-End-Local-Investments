import { Injectable, Signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private readonly apiUrl = 'https://jsonplaceholder.typicode.com/users';
  users!: Signal<any[]>;

  constructor(private http: HttpClient) {
    this.users = toSignal(this.http.get<any[]>(this.apiUrl), { initialValue: [] });
  }

  getUsersClassic() {
    return this.http.get<any[]>(this.apiUrl);
  }
}
