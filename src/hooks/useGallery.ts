import {useCallback, useEffect, useMemo, useRef, useState} from 'react';

import type {GalleryImage, GalleryItem} from '../types';
import {fetchImages, fetchImageById} from '../services/picsumService';
import {
  loadFavorites,
  persistFavorites,
  type FavoriteSnapshot,
} from '../storage/favorites';

const PAGE_SIZE = 30;

const mergeImages = (
  current: GalleryImage[],
  incoming: GalleryImage[],
): GalleryImage[] => {
  const map = new Map(current.map(item => [item.id, item]));
  incoming.forEach(item => {
    map.set(item.id, item);
  });

  return Array.from(map.values());
};

const cloneSnapshot = (snapshot: FavoriteSnapshot): FavoriteSnapshot => ({
  ids: new Set(snapshot.ids),
  items: new Map(snapshot.items),
});

export const useGallery = () => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [favoriteState, setFavoriteState] = useState<FavoriteSnapshot>({
    ids: new Set(),
    items: new Map(),
  });
  const [error, setError] = useState<string | null>(null);
  const isMountedRef = useRef(true);
  const isLoadingRef = useRef(false);
  const hydratingFavoritesRef = useRef(false);

  const loadPage = useCallback(
    async (nextPage: number, {replace}: {replace: boolean}) => {
      if (isLoadingRef.current) {
        return;
      }

      isLoadingRef.current = true;
      setIsLoading(true);
      try {
        const response = await fetchImages({
          page: nextPage,
          limit: PAGE_SIZE,
        });

        setHasMore(response.hasMore);
        setImages(prev =>
          replace ? response.data : mergeImages(prev, response.data),
        );
        setPage(nextPage);
        setError(null);
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : 'Error al cargar imágenes');
      } finally {
        isLoadingRef.current = false;
        if (isMountedRef.current) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await loadPage(1, {replace: true});
    } finally {
      if (isMountedRef.current) {
        setIsRefreshing(false);
      }
    }
  }, [loadPage]);

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore) {
      return;
    }

    await loadPage(page + 1, {replace: false});
  }, [hasMore, isLoading, loadPage, page]);

  const toggleFavorite = useCallback((image: GalleryImage) => {
    setFavoriteState(prev => {
      const nextIds = new Set(prev.ids);
      const nextItems = new Map(prev.items);

      if (nextIds.has(image.id)) {
        nextIds.delete(image.id);
        nextItems.delete(image.id);
      } else {
        nextIds.add(image.id);
        nextItems.set(image.id, image);
      }

      persistFavorites(nextItems);

      return {
        ids: nextIds,
        items: nextItems,
      };
    });
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    loadFavorites()
      .then(snapshot => {
        if (isMountedRef.current) {
          setFavoriteState(cloneSnapshot(snapshot));
        }
      })
      .catch(() => {
        // ignore
      });

    loadPage(1, {replace: true});

    return () => {
      isMountedRef.current = false;
    };
  }, [loadPage]);

  useEffect(() => {
    if (hydratingFavoritesRef.current) {
      return;
    }

    const missingIds: string[] = [];
    favoriteState.ids.forEach(id => {
      if (!favoriteState.items.has(id)) {
        missingIds.push(id);
      }
    });

    if (missingIds.length === 0) {
      return;
    }

    hydratingFavoritesRef.current = true;
    let isCancelled = false;

    const hydrate = async () => {
      try {
        const results = await Promise.allSettled(
          missingIds.map(id => fetchImageById(id)),
        );

        const resolvedImages = results
          .filter(
            (result): result is PromiseFulfilledResult<GalleryImage> =>
              result.status === 'fulfilled',
          )
          .map(result => result.value);

        if (isCancelled || resolvedImages.length === 0) {
          return;
        }

        setFavoriteState(prev => {
          const nextIds = new Set(prev.ids);
          const nextItems = new Map(prev.items);
          let hasChanges = false;

          resolvedImages.forEach(image => {
            if (nextIds.has(image.id) && !nextItems.has(image.id)) {
              nextItems.set(image.id, image);
              hasChanges = true;
            }
          });

          if (!hasChanges) {
            return prev;
          }

          persistFavorites(nextItems);
          return {
            ids: nextIds,
            items: nextItems,
          };
        });
      } finally {
        hydratingFavoritesRef.current = false;
      }
    };

    hydrate();

    return () => {
      isCancelled = true;
    };
  }, [favoriteState]);

  const favoriteItems = useMemo(() => {
    const favorites = favoriteState.ids;
    const favoriteItemsMap = favoriteState.items;

    const imagesMap = new Map<string, GalleryItem>();
    images.forEach(image => {
      imagesMap.set(image.id, image);
    });

    const result: GalleryItem[] = [];
    favorites.forEach(id => {
      const fromImages = imagesMap.get(id);
      if (fromImages) {
        result.push(fromImages);
        return;
      }

      const cached = favoriteItemsMap.get(id);
      if (cached) {
        result.push(cached);
      }
    });

    return result;
  }, [favoriteState, images]);

  return {
    images,
    favoriteItems,
    favorites: favoriteState.ids,
    isLoading,
    isRefreshing,
    hasMore,
    error,
    refresh,
    loadMore,
    toggleFavorite,
  };
};
