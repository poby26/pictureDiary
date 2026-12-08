/**
 * @file alert.ts
 * @description
 * 웹(`react-native-web`)과 네이티브(iOS/Android) 환경 모두에서
 * 알림 메시지가 정상 표시되도록 분기 처리하는 크로스 플랫폼 알림 유틸리티입니다.
 * React Native Web에서는 `Alert.alert`가 기본 no-op이므로 `window.alert`를 사용합니다.
 */

import { Alert, Platform } from 'react-native';

/**
 * 제목과 본문 메시지를 플랫폼에 맞는 알림 창으로 표시합니다.
 */
export function showAlert(title: string, message?: string): void {
  if (Platform.OS === 'web') {
    const text = message ? `${title}\n\n${message}` : title;
    if (typeof window !== 'undefined' && typeof window.alert === 'function') {
      window.alert(text);
    }
    return;
  }

  Alert.alert(title, message);
}
