/**
 * @file DiaryHeader.tsx
 * @description
 * 일기 작성, 일기 목록, 일기 보기 화면 상단에 공통으로 배치되는 네비게이션 헤더입니다.
 * 뒤로가기 스택이 없는 경우(딥링크/새로고침 진입 등)에는 홈(`/`)으로 안전하게 이동합니다.
 */

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DiaryColors, Radius, Spacing, Typography } from '@/constants/theme';

interface DiaryHeaderProps {
  title: string;
  /** 좌측 뒤로가기 버튼 노출 여부 (기본값: true) */
  showBack?: boolean;
  /** true일 경우 좌우 40px 균형 슬롯을 두어 타이틀을 화면 중앙에 정렬 */
  centerTitle?: boolean;
  /** 커스텀 뒤로가기 핸들러 (미지정 시 Expo Router back/replace('/') 동작) */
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
  centerTitle = false,
  onBack,
  leftSlot,
  rightSlot,
}: DiaryHeaderProps) {
  /** 뒤로가기 동작: 커스텀 핸들러 우선, 스택이 없으면 홈('/')으로 안전 이동 */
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

  // 중앙 정렬 모드: 좌우 동일한 너비의 슬롯(40px)을 배치해 타이틀이 정중앙에 오도록 유지
  if (centerTitle) {
    return (
      <View style={styles.centerContainer}>
        <View style={styles.sideSlot}>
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
          ) : (
            leftSlot
          )}
        </View>

        <Text style={styles.centerTitle} numberOfLines={1}>
          {title}
        </Text>

        <View style={styles.sideSlotRight}>{rightSlot}</View>
      </View>
    );
  }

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
  centerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.pageMargin,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  sideSlot: {
    width: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  sideSlotRight: {
    width: 40,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  centerTitle: {
    ...Typography.headlineLg,
    color: DiaryColors.onSurface,
    textAlign: 'center',
    flex: 1,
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
    borderWidth: 2,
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
