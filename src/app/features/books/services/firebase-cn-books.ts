import { inject, Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { environment } from '../../../../environments/environment';
import {
  collection,
  query,
  getDocs,
  Firestore,
  getFirestore,
  getDoc,
  doc,
  addDoc,
  updateDoc,
} from 'firebase/firestore/lite';
import { Book } from '../interfaces/book';
import { MatSnackBar } from '@angular/material/snack-bar';

export const DEFAULT_COVER_IMG_URL = 'https://cdn.pixabay.com/photo/2018/01/03/09/09/book-3057901_1280.png';

@Injectable()
export class FirebaseCnBooks {
  private _popUp = inject(MatSnackBar);

  private readonly NOTIFICATION_TIMER = 3000;
  private readonly _db: Firestore;

  constructor() {
    const app = initializeApp(environment.firebase);
    this._db = getFirestore(app);
  }

  public async getBooks(): Promise<Book[]> {
    try {
      const q = query(collection(this._db, 'libros'));
      const querySnapshot = await getDocs(q);

      this._popUp.open('Libros cargados', 'Cerrar', { duration: this.NOTIFICATION_TIMER });
      return querySnapshot.docs.map((book) => ({
        id: book.id,
        title: book.get('title'),
        cover_url: book.get('cover_url'),
        isbn: book.get('isbn'),
        author: book.get('author'),
        genre: book.get('genre'),
        rating: book.get('rating'),
        description: book.get('description'),
      }));
    } catch (error) {
      this._popUp.open(`Error: ${error}`, 'Cerrar', {
        panelClass: ['snackbar-error'],
      });
      return Promise.reject(error);
    }
  }

  public async getBookById(id: string): Promise<Book> {
    try {
      const d = doc(this._db, 'libros', id);
      const docSnap = await getDoc(d);

      if (docSnap.data()) {
        this._popUp.open('Libro seleccionado', 'Cerrar', { duration: this.NOTIFICATION_TIMER });
        return {
          id,
          title: docSnap.data()!['title'],
          cover_url: docSnap.data()!['cover_url'],
          isbn: docSnap.data()!['isbn'],
          author: docSnap.data()!['author'],
          genre: docSnap.data()!['genre'],
          rating: docSnap.data()!['rating'],
          description: docSnap.data()!['description'],
        };
      } else {
        this._popUp.open(`Error: No se encontró el libro`, 'Cerrar', {
          panelClass: ['snackbar-error'],
        });
        return Promise.reject('No se encontró el libro');
      }
    } catch (error) {
      this._popUp.open(`Error: ${error}`, 'Cerrar', { panelClass: ['snackbar-error'] });
      return Promise.reject(error);
    }
  }

  public async createBook(book: Omit<Book, 'id'>): Promise<string> {
    const coverImage = book.cover_url?.trim() || DEFAULT_COVER_IMG_URL;

    try {
      const booksCollection = collection(this._db, 'libros');
      const docRef = await addDoc(booksCollection, {
        title: book.title,
        cover_url: coverImage,
        isbn: book.isbn ?? '',
        author: book.author ?? '',
        genre: book.genre ?? '',
        description: book.description ?? '',
      });



      if (docRef.id) {
        this._popUp.open('Libro creado correctamente', 'Cerrar', {
          duration: this.NOTIFICATION_TIMER,
        });

        return docRef.id;
      } else {
        this._popUp.open('Error: No se pudo crear el libro', 'Cerrar', {
          panelClass: ['snackbar-error'],
        });
        return Promise.reject('No se pudo crear el libro');
      }
    } catch (error) {
      this._popUp.open(`Error: ${error}`, 'Cerrar', {
        panelClass: ['snackbar-error'],
      });
      return Promise.reject(error);
    }
  }

  public async updateBook(bookId: string, bookData: Book): Promise<void> {
    try {
      const d = doc(this._db, 'libros', bookId);

      const coverImage = bookData.cover_url?.trim() || DEFAULT_COVER_IMG_URL;

      await updateDoc(d, { title: bookData.title, author: bookData.author, genre: bookData.genre, description: bookData.description, isbn: bookData.isbn, cover_url: coverImage })

      this._popUp.open('Libro listo para editar', 'Cerrar', {
        duration: this.NOTIFICATION_TIMER,
      });

    } catch (error) {
      console.error(error);
    }
  }

  public async updateBookRating(bookId: string, rating: number): Promise<void> {
    try {
      const d = doc(this._db, 'libros', bookId);

      await updateDoc(d, { rating })

    } catch (error) {
      console.error(error);
    }
  }
}
