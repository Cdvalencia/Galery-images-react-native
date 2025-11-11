export type GalleryFilter = 'all' | 'favorites';

export interface GalleryImage {
  id: string;
  author: string;
  width: number;
  height: number;
  url: string;
  download_url: string;
}

export interface GalleryItem extends GalleryImage {
  cachedUri?: string;
}
