import { inject, Injectable, signal } from '@angular/core';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  Firestore,
  getDoc,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore/lite';
import { environment } from '../../../../environments/environment';
import { initializeApp } from 'firebase/app';
import { BookComment } from '../interfaces/book-comment';
import { FirebaseCnUsers } from '../../../auth/services/firebase-cn-users';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable()
export class FirebaseCnComments {
  public userHasCommented = signal(false);

  private readonly _db: Firestore;
  private _popUp = inject(MatSnackBar);

  constructor(private _firebaseCnUsers: FirebaseCnUsers) {
    const app = initializeApp(environment.firebase);
    this._db = getFirestore(app);
  }

  public async getCommentsByBookId(bookId: string): Promise<BookComment[]> {
    try {
      const q = query(collection(this._db, 'comentarios'), where('book_id', '==', bookId));
      const querySnapshot = await getDocs(q);

      //TODO: Pasar a servicio usuarios
      // * Obtener por id de usuario real
      const d = doc(this._db, 'users', 'OhDe31Kh19brA0mgm0jz4Ds4gv02');
      const userDocSnap = await getDoc(d);

      return querySnapshot.docs.map((comment) => {
        if (comment.get('user_id') === this._firebaseCnUsers.selectedUser()?.uid) {
          this.userHasCommented.set(true);
        }

        return {
          id: comment.id,
          bookId: comment.get('book_id'),
          // TODO: cambiar interfaz y preparar funciones de comentarios
          // userName: comment.get('user_id'),
          // userImgUrl: comment.get('user_id'),
          rating: comment.get('rating'),
          comment: comment.get('comment'),
        };
      });
    } catch (error) {
      return Promise.reject(error);
    }
  }

  public async getCommentsByUserId(userId: string): Promise<BookComment[]> {
    try {
      const q = query(collection(this._db, 'comentarios'), where('user_id', '==', userId));
      const querySnapshot = await getDocs(q);

      //TODO: Pasar a servicio usuarios
      // * Obtener por id de usuario real
      const d = doc(this._db, 'users', 'OhDe31Kh19brA0mgm0jz4Ds4gv02');
      const userDocSnap = await getDoc(d);

      return querySnapshot.docs.map((comment) => {
        return {
          id: comment.id,
          bookId: comment.get('book_id'),
          rating: comment.get('rating'),
          comment: comment.get('comment'),
        };
      });
    } catch (error) {
      return Promise.reject(error);
    }
  }

  public async createComment(commentData: Omit<BookComment, 'id'>): Promise<string> {
    const user = this._firebaseCnUsers.selectedUser();
    if (!user) {
      throw new Error('Debes iniciar sesión para publicar un comentario.');
    }

    try {
      const commentsRef = collection(this._db, 'comentarios');
      const docRef = await addDoc(commentsRef, {
        book_id: commentData.bookId,
        rating: commentData.rating,
        comment: commentData.comment ?? '',
        user_id: user.uid,
        created_at: serverTimestamp(),
      });

      // Devuelve el ID autogenerado por Firestore
      return docRef.id;
    } catch (error) {
      return Promise.reject(error);
    }
  }
  // TODO Cambiar promise a Promise<Void>
  public async deleteComment(bookId: string): Promise<void> {
    const user = this._firebaseCnUsers.selectedUser();
    if (!user) {
      throw new Error('Usuario no detectado');
    }

    try {
      const q = query(
        collection(this._db, 'comentarios'),
        where('book_id', '==', bookId),
        where('user_id', '==', user.uid),
      );
      const querySnapshot = await getDocs(q);

      await Promise.all(
        querySnapshot.docs.map((doc) => deleteDoc(doc.ref))
      );

      this.userHasCommented.set(false);
      this._popUp.open("Libro borrado", "CERRAR", { duration: 3000 })
    } catch (error) {
      return Promise.reject(error);
    }
  }
}
