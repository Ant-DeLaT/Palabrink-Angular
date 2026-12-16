export interface GoogleBookVolumeInfo {
    title: string;
    authors?: string[];
    description?: string;
    categories?: string[];
    imageLinks?: {
        smallThumbnail?: string;
        thumbnail?: string;
    };
}