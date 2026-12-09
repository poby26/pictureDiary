/**
 * @file GoodJobStamp.tsx
 * @description
 * 일기 작성 완료를 기념하는 "참! 잘했어요" 붉은 원형 도장 SVG 컴포넌트입니다.
 * - `compact`(34×34): 홈 월간 달력의 작성 완료 날짜 셀에 표시
 * - `large`(96×96): 일기 보기 화면의 200자 원고지 우하단에 오버레이 표시
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Path,
  Polygon,
  Text as SvgText,
  TextPath,
} from 'react-native-svg';

import { DiaryColors, FontFamily } from '@/constants/theme';

interface GoodJobStampProps {
  /** 도장 크기 변형 ('large': 일기 보기용 96×96, 'compact': 달력 셀용 34×34) */
  variant?: 'large' | 'compact';
}

/**
 * "참! 잘했어요" 도장 SVG 컴포넌트
 */
export function GoodJobStamp({ variant = 'large' }: GoodJobStampProps) {
  const isCompact = variant === 'compact';
  const size = isCompact ? 34 : 96;
  // compact/large가 같은 화면에 공존할 때 SVG Defs ID 충돌을 피하기 위해 variant별 고유 ID 사용
  const arcId = isCompact ? 'stamp-arc-sm' : 'stamp-arc-lg';

  return (
    <View
      style={[
        styles.wrapper,
        {
          width: size,
          height: size,
          // 일기 보기용 대형 도장은 아래 원고지 글자가 비치도록 50% 반투명 처리
          opacity: isCompact ? 0.85 : 0.5,
        },
      ]}
      // 오버레이된 도장이 스크롤/터치 이벤트를 가로채지 않도록 통과 처리
      pointerEvents="none"
      accessibilityRole="image"
      accessibilityLabel="참! 잘했어요 도장"
    >
      <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <Defs>
          <Path id={arcId} d="M 19,46 A 32,32 0 0,1 81,46" />
        </Defs>

        <Circle
          cx="50"
          cy="50"
          r="46"
          stroke={DiaryColors.error}
          strokeWidth={isCompact ? 3.4 : 3.2}
        />

        <SvgText
          fill={DiaryColors.error}
          fontSize="13"
          fontWeight="700"
          fontFamily={FontFamily.jua}
          letterSpacing="0.5"
        >
          <TextPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
            참! 잘했어요
          </TextPath>
        </SvgText>

        {/* 왼쪽 아이 */}
        <G>
          <Path
            d="M 21,49 C 20,39 27,33 35,34 C 41,35 45,39 46,45 L 21,49 Z"
            stroke={DiaryColors.error}
            strokeWidth="2"
            fill="none"
          />
          <Path
            d="M 26,48 C 26,40 30,35 34,34 L 31,47 Z"
            fill={DiaryColors.error}
          />
          <Path
            d="M 35,46 C 36,39 39,36 42,37 L 40,45 Z"
            fill={DiaryColors.error}
          />
          <Path
            d="M 32,46 C 38,44 46,44 50,47 C 46,49 38,50 32,48 Z"
            stroke={DiaryColors.error}
            strokeWidth="1.8"
            fill="none"
          />
          <Path
            d="M 24,50 C 20,50 19,55 23,57 C 25,64 31,68 37,67 C 43,66 46,60 46,52 C 46,50 45,49 44,48"
            stroke={DiaryColors.error}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M 30,54 C 31,52 33,52 34,54"
            stroke={DiaryColors.error}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <Path
            d="M 38,54 C 39,52 41,52 42,54"
            stroke={DiaryColors.error}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <Path
            d="M 33,59.5 L 39.5,59.5 C 39.5,63.5 33,63.5 33,59.5 Z"
            stroke={DiaryColors.error}
            strokeWidth="1.6"
            strokeLinejoin="round"
            fill="none"
          />
        </G>

        {/* 오른쪽 아이 */}
        <G>
          <Path
            d="M 73,43 L 80,39 C 81,42 81,45 79,48 L 73,45 Z"
            stroke={DiaryColors.error}
            strokeWidth="1.8"
            strokeLinejoin="round"
            fill="none"
          />
          <Path
            d="M 52,47 C 52,38 61,36 69,38 C 76,40 79,48 77,57 C 79,60 77,64 73,64 C 71,64 69,63 68,61 L 70,51 C 66,47 58,47 53,52 C 50,55 49,59 52,61 C 48,60 47,54 52,47 Z"
            fill={DiaryColors.error}
          />
          <Path
            d="M 53,53 C 53,61 57,67 63,67 C 69,67 73,61 73,53"
            stroke={DiaryColors.error}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M 56.5,54.5 C 57.5,52.5 59.5,52.5 60.5,54.5"
            stroke={DiaryColors.error}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <Path
            d="M 64.5,54.5 C 65.5,52.5 67.5,52.5 68.5,54.5"
            stroke={DiaryColors.error}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <Path
            d="M 59.5,59.5 L 66,59.5 C 66,63.5 59.5,63.5 59.5,59.5 Z"
            stroke={DiaryColors.error}
            strokeWidth="1.6"
            strokeLinejoin="round"
            fill="none"
          />
        </G>

        {/* 하단 별 5개 */}
        <G fill={DiaryColors.error}>
          <Polygon points="32,72 33.1,74.5 35.8,74.8 33.7,76.6 34.3,79.2 32,77.8 29.7,79.2 30.3,76.6 28.2,74.8 30.9,74.5" />
          <Polygon points="41,75 42.1,77.5 44.8,77.8 42.7,79.6 43.3,82.2 41,80.8 38.7,82.2 39.3,79.6 37.2,77.8 39.9,77.5" />
          <Polygon points="50,76.5 51.1,79 53.8,79.3 51.7,81.1 52.3,83.7 50,82.3 47.7,83.7 48.3,81.1 46.2,79.3 48.9,79" />
          <Polygon points="59,75 60.1,77.5 62.8,77.8 60.7,79.6 61.3,82.2 59,80.8 56.7,82.2 57.3,79.6 55.2,77.8 57.9,77.5" />
          <Polygon points="68,72 69.1,74.5 71.8,74.8 69.7,76.6 70.3,79.2 68,77.8 65.7,79.2 66.3,76.6 64.2,74.8 66.9,74.5" />
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-6deg' }],
  },
});
