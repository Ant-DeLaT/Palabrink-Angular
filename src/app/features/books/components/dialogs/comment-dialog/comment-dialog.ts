import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogContent, MatDialogActions, MatDialogRef } from '@angular/material/dialog';
import { MatLabel, MatFormField, MatInputModule } from '@angular/material/input';
import { FormService } from '../../../../../auth/services/form.service';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-comment-dialog',
  providers: [FormService],
  imports: [
    MatDialogContent,
    MatDialogActions,
    MatLabel,
    MatFormField,
    ReactiveFormsModule,
    MatButtonModule,
    MatInputModule
  ],
  templateUrl: './comment-dialog.html',
  styleUrl: './comment-dialog.scss',
})
export class CommentDialog {
  readonly dialogRef = inject(MatDialogRef<CommentDialog>);
  public commentForm: FormGroup;

  constructor(
    private _fb: FormBuilder,
    public formService: FormService,
  ) {
    this.commentForm = this._fb.group({
      rating: [0, [Validators.required]],
      comment: [''],
    });
  }
  closeDialog() {
    this.dialogRef.close();
  }
  onSubmit() {
    if (this.commentForm.invalid) return;

    const comment = this.commentForm.value;

    this.dialogRef.close(comment);
  }
}
