/**
 * 오늘사진 그림일기 도메인 타입 및 상수 정의
 */

export type WeatherType = 'sunny' | 'cloudy' | 'snow' | 'rain' | 'other';

export interface WeatherOption {
  type: WeatherType;
  label: string;
  iconName: string;
}

export const WEATHER_OPTIONS: readonly WeatherOption[] = [
  { type: 'sunny', label: '맑음', iconName: 'sunny-outline' },
  { type: 'cloudy', label: '흐림', iconName: 'cloud-outline' },
  { type: 'snow', label: '눈', iconName: 'snow-outline' },
  { type: 'rain', label: '비', iconName: 'rainy-outline' },
  { type: 'other', label: '기타', iconName: 'partly-sunny-outline' },
] as const;

export const MAX_CONTENT_LENGTH = 200;
export const MAX_WEATHER_CUSTOM_LENGTH = 10;

export interface DiaryEntry {
  /** 날짜 기반 고유 ID ("YYYY-MM-DD") */
  id: string;
  /** 작성 날짜 ("YYYY-MM-DD") */
  date: string;
  weather: WeatherType;
  /** weather === 'other'일 때 사용자가 직접 입력한 날씨 (최대 10자) */
  weatherCustom?: string;
  /** 앱 내부 영구 저장소(또는 웹 data/uri) 이미지 경로 */
  imageUri: string;
  title: string;
  /** 최대 200자 본문 */
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface DiaryInput {
  date: string;
  weather: WeatherType;
  weatherCustom?: string;
  imageUri: string;
  title: string;
  content: string;
}

export function getWeatherLabel(
  weather: WeatherType,
  weatherCustom?: string
): string {
  if (weather === 'other' && weatherCustom?.trim()) {
    return weatherCustom.trim();
  }
  const found = WEATHER_OPTIONS.find((item) => item.type === weather);
  return found ? found.label : '맑음';
}
