import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {getCachedImageUri} from '../storage/cache';
import palette from '../theme/colors';

interface Props {
  id: string;
  imageUrl: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export const ImageCard = ({
  id,
  imageUrl,
  isFavorite,
  onToggleFavorite,
}: Props) => {
  const [uri, setUri] = useState(imageUrl);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    getCachedImageUri(id, imageUrl)
      .then(localUri => {
        if (isActive) {
          setUri(localUri);
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [id, imageUrl]);

  return (
    <View style={styles.card}>
      <Image
        source={{uri}}
        style={styles.image}
        resizeMode="cover"
        onLoadEnd={() => setIsLoading(false)}
      />
      {isLoading && (
        <View style={styles.loader}>
          <ActivityIndicator size="small" color={palette.accent} />
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          isFavorite ? 'Eliminar de favoritos' : 'Marcar como favorito'
        }
        onPress={onToggleFavorite}
        style={[styles.favoriteButton, isFavorite && styles.favoriteButtonActive]}>
        <Text
          style={[styles.favoriteIcon, isFavorite && styles.favoriteIconActive]}
          accessible={false}>
          {isFavorite
            ? String.fromCodePoint(0x2665)
            : String.fromCodePoint(0x2661)}
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderRadius: 18,
    backgroundColor: palette.card,
    aspectRatio: 0.75,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  loader: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${palette.card}cc`,
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  favoriteButtonActive: {
    backgroundColor: palette.favoriteMuted,
    borderColor: palette.favorite,
  },
  favoriteIcon: {
    fontSize: 20,
    color: palette.favorite,
  },
  favoriteIconActive: {
    color: palette.favorite,
  },
});
