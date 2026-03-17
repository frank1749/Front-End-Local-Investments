import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { Fund } from '../../domain/fund.model';

export interface SubscribeDialogData {
  fund: Fund;
}

@Component({
  selector: 'app-fund-subscribe-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatRadioModule,
    MatButtonModule,
  ],
  templateUrl: './fund-subscribe-dialog.component.html',
  styleUrls: ['./fund-subscribe-dialog.component.css'],
})
export class FundSubscribeDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<FundSubscribeDialogComponent>);
  private readonly fb = inject(FormBuilder);
  readonly data: SubscribeDialogData = inject(MAT_DIALOG_DATA);

  readonly form = this.fb.group({
    notificationMethod: ['email' as 'email' | 'sms', Validators.required],
  });

  confirm(): void {
    if (this.form.invalid) return;
    this.dialogRef.close(this.form.value);
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
