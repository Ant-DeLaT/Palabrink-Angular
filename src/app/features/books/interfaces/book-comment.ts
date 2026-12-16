export interface BookComment {
  id: string;
  bookId: string;
  userName?: string;
  userImgUrl?: string;
  rating: number;
  comment?: string;
}
