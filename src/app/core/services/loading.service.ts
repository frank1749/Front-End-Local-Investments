import { Injectable, signal } from '@angular/core';

/** Global loading state managed via Signals */
@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly _loading = signal(false);

  /** Read-only signal exposing current loading state */
  readonly loading = this._loading.asReadonly();

  show(): void {
    this._loading.set(true);
  }

  hide(): void {
    this._loading.set(false);
  }
}
