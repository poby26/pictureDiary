import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DiaryColors, Radius, Spacing, Typography } from '@/constants/theme';

interface DiaryHeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
}

/**
 * 상단 공통 헤더 (뒤로가기 / 좌측 슬롯 / 타이틀 / 우측 액션)
 */
export function DiaryHeader({
  title,
  showBack = true,
  onBack,
  leftSlot,
  rightSlot,
}: DiaryHeaderProps) {
  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.leftGroup}>
        {showBack ? (
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="뒤로 가기"
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="arrow-back"
              size={20}
              color={DiaryColors.onSurface}
            />
          </Pressable>
        ) : null}
        {leftSlot}
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>

      {rightSlot ? <View style={styles.rightGroup}>{rightSlot}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.pageMargin,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: DiaryColors.onSurface,
    backgroundColor: DiaryColors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
  title: {
    ...Typography.headlineLg,
    color: DiaryColors.onSurface,
    flexShrink: 1,
  },
});
