import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Fund } from '../domain/fund.model';

/** HTTP data access for funds */
@Injectable({ providedIn: 'root' })
export class FundsRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/funds';

  /** Fetch all available funds */
  getAll(): Promise<Fund[]> {
    return firstValueFrom(this.http.get<Fund[]>(this.baseUrl));
  }

  /** Fetch a single fund by ID */
  getById(id: number): Promise<Fund> {
    return firstValueFrom(this.http.get<Fund>(`${this.baseUrl}/${id}`));
  }
}
