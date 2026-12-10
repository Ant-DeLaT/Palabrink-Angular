import { Component, inject, input } from '@angular/core';
import { BookComment } from '../../interfaces/book-comment';
import { FirebaseCnUsers } from '../../../../auth/services/firebase-cn-users';
import { query } from 'firebase/firestore/lite';

@Component({
  selector: 'app-user-comment',
  imports: [],
  providers: [FirebaseCnUsers],
  templateUrl: './user-comment.html',
  styleUrl: './user-comment.scss',
})
export class UserComment {
  public comment = input.required<BookComment>();
  public stars = [1, 2, 3, 4, 5];
  public firebaseCnUsers= inject(FirebaseCnUsers);
  
  // QUÉ NECESITO:
  // NOMBRE USUARIO
  // FOTO PERFIL
  // RATING USUARIO-LIBRO OK
  // COMENTARIO TABLA COMENTARIOS OK
  constructor(
    
  ) {
    // userName=query();
    // userPhoto=query();
  
   }
    isLit(star: number): boolean {
    return (this.comment()?.rating ?? 0) >= star;
  }
}
