import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';

import { DiaryColors, Radius, Spacing, Typography } from '@/constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

interface DiaryButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  iconName?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * 네오 레트로 2px 테두리 스타일 버튼
 */
export function DiaryButton({
  label,
  onPress,
  variant = 'primary',
  iconName,
  disabled = false,
  style,
}: DiaryButtonProps) {
  const bgColor =
    variant === 'primary'
      ? DiaryColors.primary
      : variant === 'danger'
        ? DiaryColors.errorContainer
        : DiaryColors.surfaceContainerLowest;

  const textColor =
    variant === 'primary'
      ? DiaryColors.onPrimary
      : variant === 'danger'
        ? DiaryColors.onErrorContainer
        : DiaryColors.onSurface;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: bgColor },
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {iconName ? (
        <Ionicons name={iconName} size={18} color={textColor} />
      ) : null}
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 13,
    borderRadius: Radius.md,
    borderWidth: 2,
    borderColor: DiaryColors.onSurface,
  },
  label: {
    ...Typography.labelLg,
  },
  pressed: {
    transform: [{ translateY: 1 }],
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.4,
  },
});
