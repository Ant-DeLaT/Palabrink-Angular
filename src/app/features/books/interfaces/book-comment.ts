export interface BookComment {
  id: string;
  bookId: string;
  // TODO: Una vez corregido e implementado en firebase-cn-comments, quitar los comentarios
  // userName: string;
  // userImgUrl: string;
  rating: number;
  comment?: string;
}
