import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { User } from '../domain/user.model';

/** HTTP data access for user/portfolio */
@Injectable({ providedIn: 'root' })
export class PortfolioRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/user';

  /** Fetch the single user record (json-server singular resource) */
  getUser(): Promise<User> {
    return firstValueFrom(this.http.get<User>(this.baseUrl));
  }

  /** Update the user record (PATCH for partial update) */
  updateUser(user: User): Promise<User> {
    return firstValueFrom(this.http.patch<User>(this.baseUrl, user));
  }
}
