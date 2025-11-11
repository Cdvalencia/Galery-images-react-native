import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';

import palette from '../theme/colors';
import type {GalleryFilter} from '../types';

interface Option<T> {
  label: string;
  value: T;
}

interface Props {
  value: GalleryFilter;
  options: Option<GalleryFilter>[];
  onChange: (value: GalleryFilter) => void;
}

export const SegmentedControl = ({value, options, onChange}: Props) => {
  const selectedIndex = useMemo(
    () => options.findIndex(option => option.value === value),
    [options, value],
  );

  return (
    <View style={styles.container}>
      {options.map((option, index) => {
        const isSelected = index === selectedIndex;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{selected: isSelected}}
            onPress={() => onChange(option.value)}
            style={[
              styles.option,
              isSelected ? styles.optionSelected : styles.optionUnselected,
            ]}>
            <Text
              style={[
                styles.label,
                isSelected ? styles.labelSelected : styles.labelUnselected,
              ]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 18,
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    borderRadius: 20,
    padding: 4,
  },
  option: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 10,
    alignItems: 'center',
  },
  optionSelected: {
    backgroundColor: palette.accent,
  },
  optionUnselected: {
    backgroundColor: 'transparent',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  labelSelected: {
    color: palette.card,
  },
  labelUnselected: {
    color: palette.textSecondary,
  },
});
