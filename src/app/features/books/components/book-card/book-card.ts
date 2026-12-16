import { Component, inject, input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Book } from '../../interfaces/book';
import { BookDialog } from '../dialogs/book-dialog/book-dialog';
import { DEFAULT_COVER_IMG_URL } from '../../services/firebase-cn-books';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-book-card',
  imports: [MatIconModule],
  templateUrl: './book-card.html',
  styleUrl: './book-card.scss',
})
export class BookCard {
  private readonly _dialog = inject(MatDialog);

  public readonly defaultCoverImgURL = DEFAULT_COVER_IMG_URL;

  //Default function creates signals
  public book = input.required<Book>();


  openCard() {
    const dialogRef = this._dialog.open(BookDialog, {
      //Call to value "Signal->SignalValue()"
      data: this.book(),
      // SI LA PROPORCIÓN SUPERA EL 65/50, GENERA "PANZA"
      // Dejado en automático, parece que funciona
      // minHeight: '65vh',
      // maxHeight:'200vh'
    });
  }
}
// https://material.angular.dev/components/dialog/examples
