import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { GoogleBookVolumeInfo } from '../interfaces/google-book-volume-info';
import { GoogleBooksResponse } from '../interfaces/google-books-response';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class GoogleBooksService {
  private readonly _http = inject(HttpClient);
  private readonly _apiUrl = 'https://www.googleapis.com/books/v1/volumes';

  async getBookByIsbn(isbn: string): Promise<GoogleBookVolumeInfo | null> {
    // Elimina guiones o espacios para evitar fallos en la búsqueda de Google Books
    const cleanIsbn = isbn.replace(/[-\s]/g, '').trim();
    const params = new HttpParams()
      .set('q', `isbn:${cleanIsbn}`)
      .set('key', environment.googleBooksApiKey);

    const response = await firstValueFrom(
      this._http.get<GoogleBooksResponse>(this._apiUrl, { params })
    );

    if (!response.items?.length) {
      return null;
    }

    return response.items[0].volumeInfo;
  }

}
