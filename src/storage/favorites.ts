import AsyncStorage from '@react-native-async-storage/async-storage';

import type {GalleryImage} from '../types';

const FAVORITES_KEY = '@galeria-NTT-Data:favorites';

export interface FavoriteSnapshot {
  ids: Set<string>;
  items: Map<string, GalleryImage>;
}

type LegacyFavorites = string[];

interface StoredFavoritesV1 {
  version: 1;
  items: GalleryImage[];
}

const createEmptySnapshot = (): FavoriteSnapshot => ({
  ids: new Set(),
  items: new Map(),
});

const normalizeSnapshot = (items: GalleryImage[]): FavoriteSnapshot => {
  const map = new Map<string, GalleryImage>();
  items.forEach(image => {
    map.set(image.id, image);
  });
  return {
    ids: new Set(map.keys()),
    items: map,
  };
};

export const loadFavorites = async (): Promise<FavoriteSnapshot> => {
  try {
    const raw = await AsyncStorage.getItem(FAVORITES_KEY);
    if (!raw) {
      return createEmptySnapshot();
    }

    const parsed: unknown = JSON.parse(raw);

    if (Array.isArray(parsed)) {
      const ids = parsed.filter(
        (value): value is string => typeof value === 'string',
      );
      return {
        ids: new Set(ids),
        items: new Map(),
      };
    }

    if (
      parsed &&
      typeof parsed === 'object' &&
      'version' in parsed &&
      (parsed as StoredFavoritesV1).version === 1 &&
      Array.isArray((parsed as StoredFavoritesV1).items)
    ) {
      return normalizeSnapshot((parsed as StoredFavoritesV1).items);
    }

    return createEmptySnapshot();
  } catch (error) {
    return createEmptySnapshot();
  }
};

export const persistFavorites = async (
  favorites: Map<string, GalleryImage>,
) => {
  try {
    const payload: StoredFavoritesV1 = {
      version: 1,
      items: Array.from(favorites.values()),
    };
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(payload));
  } catch (error) {
    // Silently ignore persistence errors.
  }
};
