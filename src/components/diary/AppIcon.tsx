/**
 * @file AppIcon.tsx
 * @description
 * 오늘사진일기 브랜드의 폴라로이드 + 연필 SVG 앱 아이콘 컴포넌트입니다.
 * Stitch Design System의 `app-icon-bar`(40×40) 및 `app-icon-large`(96×96) 규격을 그대로 구현합니다.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { DiaryColors, Radius } from '@/constants/theme';

interface AppIconProps {
  /** 아이콘 크기 변형: 'bar'(상단 헤더용 40×40) | 'large'(로딩 화면용 96×96) */
  variant?: 'bar' | 'large';
}

/**
 * 오늘사진일기 폴라로이드 + 연필 SVG 앱 아이콘
 */
export function AppIcon({ variant = 'bar' }: AppIconProps) {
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
      <Svg width="100%" height="100%" viewBox="0 0 100 100" fill="none">
        <Rect width="100" height="100" fill="#FAF9F5" />

        {/* 폴라로이드 프레임 */}
        <G rotation={-11} origin="47, 50">
          <Rect
            x="20"
            y="22"
            width="52"
            height="56"
            rx="3"
            fill="#FFFFFF"
            stroke="#68A8DF"
            strokeWidth="2.6"
          />
          <Rect
            x="25"
            y="27"
            width="42"
            height="37"
            rx="1.5"
            fill="#FFFFFF"
            stroke="#68A8DF"
            strokeWidth="2.2"
          />
          {/* 해 */}
          <Circle cx="51" cy="43" r="6.5" stroke="#F7C744" strokeWidth="2.2" />
          <Path
            d="M51 31v3M51 52v3M39 43h3M60 43h3M42.5 34.5l2.1 2.1M57.4 49.4l2.1 2.1M59.5 34.5l-2.1 2.1M44.6 49.4l-2.1 2.1"
            stroke="#F7C744"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* 구름 */}
          <Path
            d="M35 55h18.5a5.5 5.5 0 0 0 .5-11 7.5 7.5 0 0 0-14.3-2A6 6 0 0 0 35 55Z"
            fill="#FFFFFF"
            stroke="#68A8DF"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </G>

        {/* 줄무늬 연필 */}
        <G rotation={24} origin="72, 60">
          <Rect
            x="66"
            y="38"
            width="12"
            height="32"
            rx="1"
            fill="#FFFFFF"
            stroke="#E8625C"
            strokeWidth="2.4"
          />
          <Path
            d="M66 43h12M70 43v27M74 43v27"
            stroke="#F7C744"
            strokeWidth="2"
          />
          <Path d="M66 43h12" stroke="#E8625C" strokeWidth="2.2" />
          <Rect
            x="66"
            y="34"
            width="12"
            height="5"
            rx="1.5"
            fill="#FFFFFF"
            stroke="#E8625C"
            strokeWidth="2.4"
          />
          <Path
            d="M66 70l6 10 6-10Z"
            fill="#FFFFFF"
            stroke="#E8625C"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <Path d="M69.5 76l2.5 4 2.5-4Z" fill="#E8625C" />
        </G>
      </Svg>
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
});
