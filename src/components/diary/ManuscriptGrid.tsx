/**
 * @file ManuscriptGrid.tsx
 * @description
 * 200자 원고지(가로 10칸 × 세로 20줄) UI 컴포넌트입니다.
 * - 작성 모드(`editable=true`): Stitch `03_write_diary.html` 명세에 따라
 *   상단 라벨/카운터 → 분리된 `TextInput` 입력창 → 하단 200칸 원고지 카드 순으로 렌더링하며 실시간 동기화됩니다.
 * - 보기 모드(`editable=false`): 읽기 전용 200칸 원고지와 우하단 `참! 잘했어요` 도장 오버레이를 표시합니다.
 */

import React, { ReactNode, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { DiaryColors, Radius, Spacing, Typography } from '@/constants/theme';
import { MAX_CONTENT_LENGTH } from '@/types/diary';

const COLS = 10;
const ROWS = MAX_CONTENT_LENGTH / COLS; // 20줄

interface ManuscriptGridProps {
  value: string;
  /** true: 입력창 + 실시간 원고지 동기화, false: 읽기 전용 원고지 */
  editable?: boolean;
  onChangeText?: (text: string) => void;
  label?: string;
  placeholder?: string;
  /** 일기 보기 화면 등에서 우하단에 도장을 겹쳐 표시할 때 사용 */
  overlaySlot?: ReactNode;
}

/**
 * 200자 원고지 그리드 (10열 × 20행)
 * - 작성 모드(editable=true): 상단 라벨/카운터 + 분리된 텍스트 입력창 + 하단 200칸 원고지 표시
 * - 보기 모드(editable=false): 읽기 전용 200칸 원고지 + 도장 오버레이 + 하단 글자 수
 */
export function ManuscriptGrid({
  value,
  editable = false,
  onChangeText,
  label = '일기 내용 (원고지 200자)',
  placeholder = '여기에 내용을 입력하면 아래 원고지에 한 글자씩 채워집니다 (최대 200자)',
  overlaySlot,
}: ManuscriptGridProps) {
  const [isFocused, setIsFocused] = useState(false);

  // 200자 초과 입력 방어 및 유니코드 문자 단위(이모지/한글 포함) 배열 변환
  const normalized = value.slice(0, MAX_CONTENT_LENGTH);
  const chars = Array.from(normalized);

  return (
    <View style={styles.wrapper}>
      {editable ? (
        <>
          <View style={styles.headerRow}>
            <Text style={styles.headerLabel}>{label}</Text>
            <Text style={styles.headerCounter}>
              {chars.length} / {MAX_CONTENT_LENGTH}자
            </Text>
          </View>

          <TextInput
            value={normalized}
            onChangeText={(text) =>
              onChangeText?.(text.slice(0, MAX_CONTENT_LENGTH))
            }
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            multiline
            maxLength={MAX_CONTENT_LENGTH}
            placeholder={placeholder}
            placeholderTextColor={DiaryColors.onSurfaceVariant}
            textAlignVertical="top"
            style={[
              styles.textarea,
              isFocused && styles.textareaFocused,
            ]}
            accessibilityLabel="일기 본문 200자 입력"
          />
        </>
      ) : null}

      <View style={styles.paperOuter}>
        {/* 20행 × 10열 원고지 격자 생성: 마지막 행/열은 외곽선 중복을 막기 위해 하단·우측 테두리 제거 */}
        <View style={styles.grid}>
          {Array.from({ length: ROWS }).map((_, rowIdx) => (
            <View
              key={rowIdx}
              style={[
                styles.row,
                rowIdx === ROWS - 1 && styles.lastRow,
              ]}
            >
              {Array.from({ length: COLS }).map((__, colIdx) => {
                // 현재 칸에 대응하는 문자 추출 (줄바꿈 문자는 칸 내부에서 공백으로 렌더링)
                const cellIndex = rowIdx * COLS + colIdx;
                const char = chars[cellIndex] ?? '';

                return (
                  <View
                    key={colIdx}
                    style={[
                      styles.cell,
                      colIdx === COLS - 1 && styles.lastCell,
                    ]}
                  >
                    <Text style={styles.cellText}>
                      {char === '\n' ? '' : char}
                    </Text>
                  </View>
                );
              })}
            </View>
          ))}
        </View>

        {overlaySlot ? (
          <View style={styles.overlaySlot} pointerEvents="none">
            {overlaySlot}
          </View>
        ) : null}
      </View>

      {/* 보기 모드에서는 원고지 하단 우측에 최종 글자 수 카운터 표시 */}
      {!editable ? (
        <View style={styles.footer}>
          <View />
          <Text style={styles.headerCounter}>
            {chars.length} / {MAX_CONTENT_LENGTH}자
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.xs,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLabel: {
    ...Typography.labelSm,
    color: DiaryColors.onSurfaceVariant,
  },
  headerCounter: {
    ...Typography.monoSm,
    color: DiaryColors.tertiary,
  },
  textarea: {
    minHeight: 68,
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: DiaryColors.outlineVariant,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    ...Typography.bodyMd,
    color: DiaryColors.onSurface,
  },
  textareaFocused: {
    borderColor: DiaryColors.primary,
  },
  paperOuter: {
    position: 'relative',
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    overflow: 'hidden',
  },
  grid: {
    width: '100%',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: DiaryColors.primaryContainer,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: DiaryColors.primaryContainer,
  },
  lastRow: {
    // 외곽선 중복 방지가 아니라 전체 격자 하단 선 유지
  },
  cell: {
    flex: 1,
    height: 28,
    borderRightWidth: 1,
    borderRightColor: DiaryColors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: DiaryColors.surfaceContainerLowest,
  },
  lastCell: {
    // 우측 격자선 유지
  },
  cellText: {
    ...Typography.bodyMd,
    color: DiaryColors.onSurface,
    lineHeight: 20,
  },
  overlaySlot: {
    position: 'absolute',
    right: Spacing.sm,
    bottom: Spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
});
