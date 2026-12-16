import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { FormService } from '../../../../auth/services/form.service';
import { MatButtonModule } from '@angular/material/button';
import { ImageUploader } from '../../../../shared/components/image-uploader/image-uploader';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { GoogleBooksService } from '../../services/google-books-service';
import { FirebaseCnBooks } from '../../services/firebase-cn-books';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FirebaseCnComments } from '../../services/firebase-cn-comments';
import { Router } from '@angular/router';
import { HeaderService } from '../../../../core/services/header.service';
import { Book } from '../../interfaces/book';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialog } from '../../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-create-edit-book',
  providers: [
    FormService,
    GoogleBooksService,
    FirebaseCnBooks,
    FirebaseCnComments
  ],
  imports: [
    MatInputModule,
    MatButtonModule,
    ReactiveFormsModule,
    CommonModule,
    ImageUploader,
  ],
  templateUrl: './create-edit-book.html',
  styleUrl: './create-edit-book.css',
})
export class CreateEditBook {
  private _router = inject(Router);
  private _fb = inject(FormBuilder);
  public formService = inject(FormService);
  private _googleBooks = inject(GoogleBooksService);
  private _firebaseCnBooks = inject(FirebaseCnBooks);
  private _popUp = inject(MatSnackBar);
  private _fireBaseCnComments = inject(FirebaseCnComments);
  public createBookForm: FormGroup;
  private _headerService = inject(HeaderService);
  private _dialog = inject(MatDialog);

  public book = signal<Book | null>(null);
  public id = input<string>();


  private readonly ISBN_PATTERN = /^(?=(?:\d[- ]?){9}[\dXx]$|(?:\d[- ]?){13}$)\d+(?:-\d+)*[\dXx]?$/;

  btnContents = signal("Cargando Botón");
  constructor(

  ) {
    this.createBookForm = this._fb.group({

      isbn: [
        '',
        [Validators.pattern(this.ISBN_PATTERN)]
      ],
      title: [
        '',
        [Validators.required]
      ],
      author: [''],
      genre: [''],
      description: [''],
      cover_url: [''],
    })

    effect(() => {
      const bookId = this.id();

      if (bookId) {
        this._loadBook(bookId);
      } else {
        this.btnContents.set("Crear Libro");
        this._headerService.title.set('Crear libro');
      }
    })

  }

  private _loadBook(bookId: string) {
    this._firebaseCnBooks.getBookById(bookId).then((book) => {
      this.book.set(book);
      this._headerService.title.set(`Editar ${book.title}`);

      this.btnContents.set("Editar Libro");

      this.createBookForm.patchValue({
        title: book.title,
        author: book.author,
        description: book.description,
        genre: book.genre,
        cover_url: book.cover_url
      });

    })
      .catch((error) => {
        console.error('Error al obtener el libro por ID:', error);
        this.book.set(null);
      });

  }

  onSubmit() {
    if (this.createBookForm.invalid) return;

    const formBook = this.createBookForm.getRawValue();

    if (this.id()) {
      this._editBook(this.id()!, formBook);
    } else {
      this._createBook(formBook);
    }


  }
  private _createBook(formBook: Book): void {
    // Si tiene ISBN, muestra primero un diálogo de confirmación

    if (formBook.isbn) {

      const dialogRef = this._dialog.open(ConfirmDialog, {
        disableClose: true,
        data: { title: 'Vas a crear un libro inalterable en tu librería' },
      });

      dialogRef.afterClosed().subscribe((accepted) => {
        if (accepted) {
          this._createInFirebase(formBook);
        }
      });

    } else {
      this._createInFirebase(formBook);
    }
  }



  private _createInFirebase(formBook: Book) {
    this._firebaseCnBooks.createBook(formBook).then((bookId) => {
      //Añadir comentario
      this._fireBaseCnComments
        .createComment({ bookId: bookId, rating: 0 }).then(() =>
          this._router.navigateByUrl("library")
        );

    });
  }


  private _editBook(bookId: string, formBook: Book) {
    // TODO:Si tiene ISBN, muestra primero un diálogo de confirmación
    // OPT: NO RECONOCE SUBTITLE
    if (formBook.isbn) {

      const dialogRef = this._dialog.open(ConfirmDialog, {
        disableClose: true,
        data: { 
          title: 'Vas a crear un libro inalterable en tu librería',
          subtitle: '¿Estás seguro?' 
        },
      });

      dialogRef.afterClosed().subscribe((accepted) => {
        if (accepted) {
          this._firebaseCnBooks.updateBook(bookId, formBook).then(() => this._router.navigate(["library"]));
        }
      });

    } else {
      this._firebaseCnBooks.updateBook(bookId, formBook).then(() => this._router.navigate(["library"]));
    }
  }




  async checkISBN(isbn: string) {
    // 
    if (!isbn) return;

    const book = await this._googleBooks.getBookByIsbn(isbn);

    if (book) {
      const title = book.title ?? '';
      const author = book.authors?.[0] ?? '';
      const genre = book.categories?.[0] ?? '';
      const description = book.description ?? '';

      this.createBookForm.patchValue({
        title,
        author,
        genre,
        description
      });

      if (title) this.createBookForm.controls['title'].disable();
      if (author) this.createBookForm.controls['author'].disable();
      if (genre) this.createBookForm.controls['genre'].disable();
      if (description) this.createBookForm.controls['description'].disable();
      this._router.parseUrl('/login');
      this._popUp.open("Libro creado", "Cerrar", { duration: 3000 })
    }
  }

  getImageUrl(url: string) {
    this.createBookForm.patchValue({ cover_url: url });
  }
} 
