import { Component, effect, inject, input, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { FirebaseCnBooks } from '../../services/firebase-cn-books';
import { Book } from '../../interfaces/book';
import { isPlatformBrowser } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BookComment } from '../../interfaces/book-comment';
import { HeaderService } from '../../../../core/services/header.service';
import { MatButtonModule } from '@angular/material/button';
import { FirebaseCnComments } from '../../services/firebase-cn-comments';
import { UserComment } from '../user-comment/user-comment';
import { MatDialog } from '@angular/material/dialog';
import { CommentDialog } from '../dialogs/comment-dialog/comment-dialog';
import { ConfirmDialog } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { GoogleBooksService } from '../../services/google-books-service';

@Component({
  selector: 'app-selected-book',
  imports: [MatButtonModule, UserComment],
  templateUrl: './selected-book.html',
  styleUrl: './selected-book.scss',
  providers: [FirebaseCnBooks, FirebaseCnComments],
})
export class SelectedBook {
  private _fireBaseCnBooks = inject(FirebaseCnBooks);
  public fireBaseCnComments = inject(FirebaseCnComments);
  private readonly _platformId = inject(PLATFORM_ID);
  private _dialog = inject(MatDialog);
  // TODO, baja prioridad: Hacer que el título del header sea el título del libro
  private _title = inject(HeaderService);

  public id = input.required<string>();
  public book = signal<Book | null>(null);
  // Interfaz hecha. TODO: Incorporar comentarios a libros
  public comments = signal<BookComment[]>([]);



  public stars = [1, 2, 3, 4, 5];

  constructor(
    private _headerService: HeaderService,
    private _popUp: MatSnackBar,
  ) {
    effect(() => {
      const currentId = this.id();
      if (!isPlatformBrowser(this._platformId) || !currentId) return;

      this._fireBaseCnBooks
        .getBookById(currentId)
        .then((book) => {
          this.book.set(book);
          this._headerService.title.set(book.title);

          this._getBookComments(book.id);
        })
        .catch((error) => {
          console.error('Error al obtener el libro por ID:', error);
          this.book.set(null);
        });
    });
  }

  isLit(star: number): boolean {
    return (this.book()?.rating ?? 0) >= star;
  }

  private _getBookComments(bookId: string): void {
    this.fireBaseCnComments.getCommentsByBookId(bookId).then((comments) => {

      const filteredComments = comments.filter((c) => {
        return c.rating > 0 && c.rating < 6;
      });

      this.comments.set(filteredComments);
    });
  }

  addToLibrary() {
    this.fireBaseCnComments
      .createComment({ bookId: this.id(), rating: 0 })
      .then(() => this._getBookComments(this.id()!));
    this._popUp.open("Libro añadido", "Cerrar", { duration: 3000 })
  }

  deleteFromLibrary() {
    // TODO recuperar del profile el confirm
    const dialogRef = this._dialog.open(ConfirmDialog, {
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((accepted) => {
      if (accepted) {
        this.fireBaseCnComments.deleteComment(this.id()).then(() => this._getBookComments(this.id()!));
        this._popUp.open("Libro eliminado de la biblioteca", "Cerrar", { duration: 3000 })
      }
    });

  }

  addComment() {
    const dialogRef = this._dialog.open(CommentDialog);

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        const commentData = {
          bookId: this.id(),
          ...result,
        };

        this.fireBaseCnComments
          .createComment(commentData)
          .then(async () => {
            // updateBookRating
            //TODO: Revisar recarga
            const comments = (await this.fireBaseCnComments.getCommentsByBookId(this.id())).filter(c => (c.rating > 0));
            let rating = 0;
            comments.forEach(c => {
              rating += c.rating;
            })
            rating = Math.round(rating / comments.length);

            this._fireBaseCnBooks.updateBookRating(this.id(), rating);
            // this._getBookComments(this.id())
            this._fireBaseCnBooks
              .getBookById(this.id())
          });
      }
    });
  }

}
