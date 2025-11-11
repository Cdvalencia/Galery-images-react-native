import React, {useMemo, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {ImageCard} from '../components/ImageCard';
import {GalleryHeader} from '../components/GalleryHeader';
import palette from '../theme/colors';
import type {GalleryFilter} from '../types';
import {useGallery} from '../hooks/useGallery';

const NUM_COLUMNS = 2;
const ITEM_SPACING = 16;

export const GalleryScreen = () => {
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const {
    images,
    favoriteItems,
    favorites,
    isLoading,
    isRefreshing,
    hasMore,
    error,
    refresh,
    loadMore,
    toggleFavorite,
  } = useGallery();

  const data = useMemo(() => {
    return filter === 'favorites' ? favoriteItems : images;
  }, [favoriteItems, filter, images]);

  const showFooterLoader =
    isLoading && filter === 'all' && hasMore && data.length > 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={palette.background} />
      <FlatList
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        data={data}
        numColumns={NUM_COLUMNS}
        keyExtractor={item => item.id}
        ListHeaderComponent={
          <GalleryHeader
            filter={filter}
            onFilterChange={setFilter}
            totalCount={images.length}
            favoritesCount={favorites.size}
          />
        }
        renderItem={({item}) => (
          <View style={styles.cardWrapper}>
            <ImageCard
              id={item.id}
              imageUrl={item.download_url}
              isFavorite={favorites.has(item.id)}
              onToggleFavorite={() => toggleFavorite(item)}
            />
          </View>
        )}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            colors={[palette.accent]}
            tintColor={palette.accent}
          />
        }
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (filter === 'all' && hasMore) {
            loadMore();
          }
        }}
        ListFooterComponent={
          showFooterLoader ? (
            <View style={styles.footer}>
              <ActivityIndicator size="small" color={palette.accent} />
            </View>
          ) : null
        }
        ListEmptyComponent={
          !isLoading && !isRefreshing ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>
                {error
                  ? 'No pudimos cargar la galería'
                  : filter === 'favorites'
                  ? 'Aún no tienes favoritos'
                  : 'Cargando galería'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {error
                  ? 'Revisa tu conexión e intenta nuevamente deslizando hacia abajo.'
                  : filter === 'favorites'
                  ? 'Marca las imágenes que más te gusten para verlas aquí.'
                  : 'Desliza hacia abajo para actualizar si tarda demasiado.'}
              </Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  listContent: {
    paddingBottom: 24,
  },
  columnWrapper: {
    paddingHorizontal: 20,
    gap: ITEM_SPACING,
  },
  cardWrapper: {
    flex: 1,
    marginBottom: ITEM_SPACING,
  },
  footer: {
    paddingVertical: 24,
  },
  emptyState: {
    paddingVertical: 80,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: palette.textPrimary,
  },
  emptySubtitle: {
    textAlign: 'center',
    fontSize: 14,
    color: palette.textSecondary,
  },
});
