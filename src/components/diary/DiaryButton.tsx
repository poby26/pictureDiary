/**
 * @file DiaryButton.tsx
 * @description
 * Stitch Design System의 네오 레트로 스타일(선명한 2px `#191C1E` 테두리 + 눌림 오프셋)을
 * 적용한 공통 액션 버튼 컴포넌트입니다.
 */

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

/** 버튼 시각적 스타일 변형: primary(하늘색) | secondary(흰색) | danger(연분홍 에러) */
type ButtonVariant = 'primary' | 'secondary' | 'danger';

interface DiaryButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  /** 라벨 좌측에 표시할 Ionicons 아이콘 이름 */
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
  // 변형(variant)에 따라 배경색과 전경(아이콘·텍스트) 색상을 일관되게 매핑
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
      // 비활성화 상태에서는 눌림 피드백(translateY)을 적용하지 않음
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
