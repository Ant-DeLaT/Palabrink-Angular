import { GoogleBookVolumeInfo } from "./google-book-volume-info";

export interface GoogleBooksResponse {
    totalItems: number;
    items?: Array<{
        id: string;
        volumeInfo: GoogleBookVolumeInfo;
    }>;
}