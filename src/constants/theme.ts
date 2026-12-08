/**
 * 오늘사진일기 — 그림일기 디자인 시스템 토큰
 * Google Stitch Design System 기준
 */

export const DiaryColors = {
  // 메인 & 서브 크레파스 컬러
  primary: '#8AD0F1',
  onPrimary: '#001F2A',
  primaryContainer: '#FFB1C7',
  onPrimaryContainer: '#3E011C',

  secondary: '#FFB1C7',
  onSecondary: '#3E011C',
  secondaryContainer: '#C7FFC3',
  onSecondaryContainer: '#002106',

  tertiary: '#115EAF',
  onTertiary: '#FFFFFF',

  crayonSky: '#8AD0F1',
  crayonPink: '#FFB1C7',
  crayonBlue: '#6EA8FE',
  crayonGreen: '#9CE59C',
  crayonOrange: '#FFB570',

  // 상태 & 도장 컬러
  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',

  // 표면(Surface) 계층
  surface: '#F4ECD8',
  surfaceDim: '#E0E3E5',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F4FAFF',
  surfaceContainer: '#FFF0F5',
  surfaceContainerHigh: '#E9F2F8',
  surfaceContainerHighest: '#DBE4E9',
  surfaceVariant: '#FFD9E2',

  // 텍스트 & 테두리
  onSurface: '#191C1E',
  onSurfaceVariant: '#40484D',
  outline: '#70787D',
  outlineVariant: '#BFC8CD',
  inverseSurface: '#2D3133',
  inverseOnSurface: '#EFF1F3',
} as const;

export const FontFamily = {
  jua: 'Jua_400Regular',
  notoRegular: 'NotoSansKR_400Regular',
  notoMedium: 'NotoSansKR_500Medium',
  notoBold: 'NotoSansKR_700Bold',
  monoMedium: 'JetBrainsMono_500Medium',
} as const;

export const Typography = {
  displayLg: {
    fontFamily: FontFamily.jua,
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: -0.25,
  },
  displayLgMobile: {
    fontFamily: FontFamily.jua,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.25,
  },
  headlineLg: {
    fontFamily: FontFamily.jua,
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: 0,
  },
  headlineMd: {
    fontFamily: FontFamily.jua,
    fontSize: 20,
    lineHeight: 28,
    letterSpacing: 0,
  },
  titleMd: {
    fontFamily: FontFamily.notoBold,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  },
  bodyLg: {
    fontFamily: FontFamily.notoRegular,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  },
  bodyMd: {
    fontFamily: FontFamily.notoRegular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  labelLg: {
    fontFamily: FontFamily.notoBold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  labelSm: {
    fontFamily: FontFamily.notoMedium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  monoSm: {
    fontFamily: FontFamily.monoMedium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  section: 24,
  pageMargin: 16,
  // 기존 템플릿 호환용 (Phase 5에서 제거 예정)
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  sm: 4,
  default: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

// 기존 템플릿 호환용 (Phase 5에서 제거 예정)
export const Colors = {
  light: {
    text: DiaryColors.onSurface,
    background: DiaryColors.surface,
    backgroundElement: DiaryColors.surfaceContainerLowest,
    backgroundSelected: DiaryColors.surfaceContainer,
    textSecondary: DiaryColors.onSurfaceVariant,
  },
  dark: {
    text: DiaryColors.onSurface,
    background: DiaryColors.surface,
    backgroundElement: DiaryColors.surfaceContainerLowest,
    backgroundSelected: DiaryColors.surfaceContainer,
    textSecondary: DiaryColors.onSurfaceVariant,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light;

export const Fonts = {
  sans: FontFamily.notoRegular,
  serif: FontFamily.notoRegular,
  rounded: FontFamily.jua,
  mono: FontFamily.monoMedium,
} as const;

export const BottomTabInset = 0;
export const MaxContentWidth = 480;
