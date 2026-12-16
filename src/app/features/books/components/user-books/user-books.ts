import { Component, computed, effect, inject, signal } from '@angular/core';
import { BookCard } from '../book-card/book-card';
import { Book } from '../../interfaces/book';
import { HeaderService } from '../../../../core/services/header.service';
import { FirebaseCnBooks } from '../../services/firebase-cn-books';
import { FirebaseCnComments } from '../../services/firebase-cn-comments';
import { BookComment } from '../../interfaces/book-comment';
import { FirebaseCnUsers } from '../../../../auth/services/firebase-cn-users';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialog } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { Router } from '@angular/router';

//TODO: Cambiar "User-books" a "Library"
@Component({
  selector: 'app-user-books',
  imports: [BookCard, MatButtonModule, MatMenuModule],
  providers: [FirebaseCnBooks, FirebaseCnComments, ConfirmDialog],
  templateUrl: './user-books.html',
  styleUrl: './user-books.scss',
})
export class UserBooks {

  private readonly _firebaseCnBooks = inject(FirebaseCnBooks);
  private readonly _firebaseCnComments = inject(FirebaseCnComments);
  private readonly _firebaseCnUsers = inject(FirebaseCnUsers);
  private _dialog = inject(MatDialog);
  public router = inject(Router);

  public books = signal<Book[]>([]);
  constructor(private _headerService: HeaderService) {
    this._headerService.title.set(
      'Librería de ' + this._firebaseCnUsers.selectedUser()?.displayName,
    );

    effect(() => {
      const userId = this._firebaseCnUsers.selectedUser()?.uid;
      if (userId) {
        this._firebaseCnComments.getCommentsByUserId(userId).then((comments: BookComment[]) => {
          this._firebaseCnBooks
            .getBooks()
            .then((books: Book[]) => {
              console.log('Estoy dentro de getBooks ', books);

              const userBooks = books.filter((b) => comments.some((c) => c.bookId === b.id));
              this.books.set(userBooks);
            })
            .catch((error: Error) => {
              console.error(error);
            });
        });
      }
    });
  }

}
