/**
 * @file diary.ts
 * @description
 * 오늘사진 그림일기 앱의 핵심 도메인 모델, 날씨 선택지 상수, 글자 수 제한 및
 * 날씨 라벨 변환 헬퍼를 정의합니다.
 * Zustand 스토어(`useDiaryStore.ts`)와 작성/목록/보기 화면에서 공통으로 참조합니다.
 */

/** 지원되는 오늘의 날씨 코드 (5종) */
export type WeatherType = 'sunny' | 'cloudy' | 'snow' | 'rain' | 'other';

/** 날씨 선택 칩 UI 렌더링에 사용하는 메타데이터 구조 */
export interface WeatherOption {
  type: WeatherType;
  /** 사용자에게 표시되는 한국어 라벨 */
  label: string;
  /** `@expo/vector-icons` Ionicons 아이콘 이름 */
  iconName: string;
}

/** 일기 작성 화면에서 선택 가능한 5가지 날씨 옵션 목록 */
export const WEATHER_OPTIONS: readonly WeatherOption[] = [
  { type: 'sunny', label: '맑음', iconName: 'sunny-outline' },
  { type: 'cloudy', label: '흐림', iconName: 'cloud-outline' },
  { type: 'snow', label: '눈', iconName: 'snow-outline' },
  { type: 'rain', label: '비', iconName: 'rainy-outline' },
  { type: 'other', label: '기타', iconName: 'partly-sunny-outline' },
] as const;

/** 원고지 본문 최대 글자 수 (10열 × 20행 = 200칸) */
export const MAX_CONTENT_LENGTH = 200;
/** 날씨 '기타' 선택 시 직접 입력 가능한 최대 글자 수 */
export const MAX_WEATHER_CUSTOM_LENGTH = 10;

/** 로컬 스토리지에 영구 저장되는 그림일기 단건 데이터 구조 */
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

/** 일기 저장(`saveEntry`) 시 스토어에 전달하는 입력 DTO */
export interface DiaryInput {
  /** 작성 대상 날짜 키 ("YYYY-MM-DD") */
  date: string;
  weather: WeatherType;
  weatherCustom?: string;
  /** 선택한 원본 이미지 URI (저장 과정에서 영구 경로로 변환됨) */
  imageUri: string;
  title: string;
  content: string;
}

/**
 * 날씨 코드와 사용자 직접 입력값을 조합해 화면에 표시할 날씨 문자열을 반환합니다.
 * 'other' 타입이면서 직접 입력값이 비어 있지 않으면 직접 입력값을 우선 표시합니다.
 */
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
