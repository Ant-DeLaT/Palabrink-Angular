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
      this.userHasCommented.set(false);

      const q = query(collection(this._db, 'comentarios'), where('book_id', '==', bookId));
      const querySnapshot = await getDocs(q);
      const currentUserId = this._firebaseCnUsers.selectedUser()?.uid;

      // Evita llamadas duplicadas a Firestore si un mismo usuario tiene varios comentarios
      const userCache = new Map<string, ReturnType<FirebaseCnUsers['getUserById']>>();

      return await Promise.all(
        querySnapshot.docs.map(async (commentDoc) => {
          const data = commentDoc.data();
          const userId: string | undefined = data['user_id'];

          if (userId && userId === currentUserId) {
            this.userHasCommented.set(true);
          }

          if (userId && !userCache.has(userId)) {
            userCache.set(userId, this._firebaseCnUsers.getUserById(userId));
          }

          const commentUser = userId ? await userCache.get(userId) : null;

          return {
            id: commentDoc.id,
            bookId: data['book_id'],
            userName: commentUser?.name ?? 'Usuario anónimo',
            userImgUrl: commentUser?.profileImgUrl ?? '',
            rating: data['rating'],
            comment: data['comment'],
          };
        }));
    } catch (error) {
      return Promise.reject(error);
    }
  }

  public async getCommentsByUserId(userId: string): Promise<BookComment[]> {
    try {
      const q = query(collection(this._db, 'comentarios'), where('user_id', '==', userId));
      const querySnapshot = await getDocs(q);
      const currentUserId = this._firebaseCnUsers.selectedUser()?.uid;

      // Evita llamadas duplicadas a Firestore si un mismo usuario tiene varios comentarios
      const userCache = new Map<string, ReturnType<FirebaseCnUsers['getUserById']>>();

      return await Promise.all(
        querySnapshot.docs.map(async (commentDoc) => {
          const data = commentDoc.data();
          const userId: string | undefined = data['user_id'];

          if (userId && userId === currentUserId) {
            this.userHasCommented.set(true);
          }

          if (userId && !userCache.has(userId)) {
            userCache.set(userId, this._firebaseCnUsers.getUserById(userId));
          }

          const commentUser = userId ? await userCache.get(userId) : null;

          return {
            id: commentDoc.id,
            bookId: data['book_id'],
            userName: commentUser?.name ?? 'Usuario anónimo',
            userImgUrl: commentUser?.profileImgUrl ?? '',
            rating: data['rating'],
            comment: data['comment'],
          };
        }));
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
