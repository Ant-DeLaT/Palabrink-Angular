// !TODOTODO: COMPROBAR USO DE IMPORTACIONES, POSIBLE CÓDIGO INNECESARIO PRESENTE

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
// import { AddIsbnBookDialog } from '../dialogs/add-isbn-book-dialog/add-isbn-book-dialog';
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

  //TODO: Añadir libro a biblioteca
  /*
   Abrir un desplegable
   ¿Tienes ISBN?
   Crear borrador
  */
  addBookByISBN() {
    //TODO:Añadir libro por ISBN
    /*
    * Abrir un diálogo con un input para ISBN y un botón de "Buscar"
    * Consultar libros en API GOOGLE BOOKS
    * Si correcto, mostrar pantalla selected-book con el nuevo libro y un pop-up de "añadido"
    * Si incorrecto, mostrar mensaje de error en el formulario del diálogo
    */

    // const dialogRef = this._dialog.open(AddIsbnBookDialog, {
    //   disableClose: true,
    // });

    // dialogRef.afterClosed().subscribe((response) => {
    //   if (response) {
    //     console.log('Añadir libro por ISBN', response);
    //   }
    // });
  }

  createBookDraft() {
    //TODO:Crear borrador
    /*
    * Enviar a otra página para mostrar el formulario
    * Se muestra un formulario con los campos de Book, donde sólo es obligatorio el título
    * Al aceptar, se creará un borrador.
    * Si introduces el ISBN, saltará un mensaje de confirmación, indicando que este dejará de ser un borrador y no se podrá editar
    * Al lado del input de ISBN, se mostrará un botón "buscar"
    * Si incorrecto, mostrar errores de validación (formulario)
    * Si correcto reenviar a library
    *  Si un libro es un borrador necesita de una imagen
    *     Dependerá de si tiene cover_url-> "url" ?? "color plano"
    *  BOOK{
    * title: string;
    * isbn?: string;
    * cover_url?: string;
    * author?: string;
    * genre?: string;
    * rating?: number;
    * description?: string;}
    */
    // const dialogRef = this._dialog.open(ConfirmDialog, {
    //   disableClose: true,
    // });

    //   dialogRef.afterClosed().subscribe((accepted) => {
    //     if (accepted) {
    //       this._firebaseCnUsers.deleteAccount()
    //       this._router.ngOnDestroy;
    //       this._router.navigateByUrl('login');
    //       this._popUp.open('Cuenta borrada exitosamente', 'Cerrar', { duration: 3000 });
    //     }
    //   });
    // }
  }
}
