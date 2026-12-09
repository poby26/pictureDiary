/**
 * @file AppIcon.tsx
 * @description
 * 오늘사진일기 브랜드의 앱 아이콘 컴포넌트입니다.
 * 사용자가 제공한 공식 아이콘 이미지(`assets/images/pictureDiary_Icon.jpg`)를
 * 상단 앱 바(`bar`: 40×40) 및 로딩 화면(`large`: 96×96) 규격에 맞춰 렌더링합니다.
 */

import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { DiaryColors, Radius } from '@/constants/theme';

const APP_ICON_SOURCE = require('../../../assets/images/pictureDiary_Icon.jpg');

interface AppIconProps {
  /** 아이콘 크기 변형: 'bar'(상단 헤더용 40×40) | 'large'(로딩 화면용 96×96) */
  variant?: 'bar' | 'large';
}

/**
 * 오늘사진일기 공식 앱 아이콘 이미지 컴포넌트
 */
export function AppIcon({ variant = 'bar' }: AppIconProps) {
  // 상단 앱 바(40px)와 로딩 화면(96px) 규격에 맞춰 컨테이너 크기와 라운드를 동적 결정
  const isLarge = variant === 'large';
  const size = isLarge ? 96 : 40;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: isLarge ? Radius.lg : Radius.md,
        },
      ]}
      accessibilityRole="image"
      accessibilityLabel="오늘사진일기 앱 아이콘"
    >
      <Image
        source={APP_ICON_SOURCE}
        style={styles.image}
        contentFit="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 2,
    borderColor: DiaryColors.onSurface,
    backgroundColor: DiaryColors.surfaceContainerLowest,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
