import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogActions, MatDialogRef } from '@angular/material/dialog';

interface ConfirmDialogData {
  title?: string;
  subtitle?: string;
}

@Component({
  selector: 'app-confirm-dialog',
  imports: [MatDialogActions, MatButtonModule],
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.css',
})
export class ConfirmDialog {
  readonly dialogRef = inject(MatDialogRef<ConfirmDialog>);
  private readonly _rawData = inject<ConfirmDialogData | null>(MAT_DIALOG_DATA, { optional: true });

  readonly data: Required<ConfirmDialogData> = {
    title: this._rawData?.title ?? '¿Estás seguro?',
    subtitle: this._rawData?.subtitle ?? '',
  };

  accept() {
    this.dialogRef.close(true);
  }

  cancel() {
    this.dialogRef.close(false);
  }
}
