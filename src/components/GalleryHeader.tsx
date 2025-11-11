import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import palette from '../theme/colors';
import type {GalleryFilter} from '../types';
import {SegmentedControl} from './SegmentedControl';

interface Props {
  filter: GalleryFilter;
  onFilterChange: (value: GalleryFilter) => void;
  totalCount: number;
  favoritesCount: number;
}

export const GalleryHeader = ({
  filter,
  onFilterChange,
  totalCount,
  favoritesCount,
}: Props) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tu galería</Text>
      <Text style={styles.subtitle}>
        Explora imágenes inspiradoras y marca tus favoritas.
      </Text>
      <SegmentedControl
        value={filter}
        options={[
          {label: `Todas (${totalCount})`, value: 'all'},
          {label: `Favoritas (${favoritesCount})`, value: 'favorites'},
        ]}
        onChange={onFilterChange}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
    backgroundColor: palette.background,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: palette.textPrimary,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: palette.textSecondary,
  },
});
