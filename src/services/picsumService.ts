import type {GalleryImage} from '../types';

const API_BASE = 'https://picsum.photos';
const API_URL = `${API_BASE}/v2/list`;

export interface FetchImagesParams {
  page: number;
  limit?: number;
}

export interface FetchImagesResponse {
  data: GalleryImage[];
  hasMore: boolean;
}

export const fetchImageById = async (id: string): Promise<GalleryImage> => {
  const response = await fetch(`${API_BASE}/id/${id}/info`);

  if (!response.ok) {
    throw new Error(`Picsum request failed with status ${response.status}`);
  }

  return response.json() as Promise<GalleryImage>;
};

export const fetchImages = async ({
  page,
  limit = 30,
}: FetchImagesParams): Promise<FetchImagesResponse> => {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const response = await fetch(`${API_URL}?${query.toString()}`);

  if (!response.ok) {
    throw new Error(`Picsum request failed with status ${response.status}`);
  }

  const data: GalleryImage[] = await response.json();

  return {
    data,
    hasMore: data.length === limit,
  };
};
