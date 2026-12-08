/**
 * @file _layout.tsx
 * @description
 * Expo Router 루트 레이아웃입니다.
 * 1) 커스텀 Google Fonts(Jua, Noto Sans KR, JetBrains Mono) 로드
 * 2) Zustand AsyncStorage 영구 데이터 복원(Hydration) 완료 대기
 * 3) 위 두 조건이 준비될 때까지 Stitch `01_loading.html` 기반 앱 로딩 화면을 표시한 뒤
 *    네이티브 스플래시를 숨기고 Stack 네비게이터를 렌더링합니다.
 */

import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono';
import { Jua_400Regular } from '@expo-google-fonts/jua';
import {
  NotoSansKR_400Regular,
  NotoSansKR_500Medium,
  NotoSansKR_700Bold,
} from '@expo-google-fonts/noto-sans-kr';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/diary/AppIcon';
import { DiaryColors, Spacing, Typography } from '@/constants/theme';
import { useDiaryStore } from '@/store/useDiaryStore';

// 폰트 및 스토어 복원이 완료될 때까지 네이티브 스플래시 화면 유지
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const hasHydrated = useDiaryStore((state) => state.hasHydrated);

  const [fontsLoaded, fontError] = useFonts({
    Jua_400Regular,
    NotoSansKR_400Regular,
    NotoSansKR_500Medium,
    NotoSansKR_700Bold,
    JetBrainsMono_500Medium,
  });

  // 폰트 로드 실패 시에도 앱이 무한 로딩에 빠지지 않도록 fontError를 허용
  const isReady = (fontsLoaded || Boolean(fontError)) && hasHydrated;

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isReady]);

  if (!isReady) {
    return (
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <View style={styles.loadingContainer}>
          <AppIcon variant="large" />
          <Text style={styles.loadingTitle}>오늘사진일기</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: DiaryColors.surface },
        }}
      />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: DiaryColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  loadingTitle: {
    ...Typography.displayLgMobile,
    color: DiaryColors.onSurface,
  },
});
