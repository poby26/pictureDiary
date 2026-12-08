import React, { ComponentRef, ReactNode, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { DiaryColors, Radius, Spacing, Typography } from '@/constants/theme';
import { MAX_CONTENT_LENGTH } from '@/types/diary';

const COLS = 10;
const ROWS = MAX_CONTENT_LENGTH / COLS; // 20줄

interface ManuscriptGridProps {
  value: string;
  editable?: boolean;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  /** 일기 보기 화면 등에서 우하단에 도장을 겹쳐 표시할 때 사용 */
  overlaySlot?: ReactNode;
}

/**
 * 200자 원고지 그리드 (10열 × 20행)
 * - 작성 모드: 탭하면 숨겨진 TextInput에 포커스되어 한글 조합 및 200자 입력 지원
 * - 보기 모드: 읽기 전용 원고지 + 도장 오버레이 지원
 */
export function ManuscriptGrid({
  value,
  editable = false,
  onChangeText,
  placeholder = '여기를 눌러 오늘의 일기를 200자 이내로 적어보세요.',
  overlaySlot,
}: ManuscriptGridProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [isFocused, setIsFocused] = useState(false);

  const normalized = value.slice(0, MAX_CONTENT_LENGTH);
  const chars = Array.from(normalized);

  const handlePress = () => {
    if (editable) {
      inputRef.current?.focus();
    }
  };

  return (
    <View style={styles.wrapper}>
      <Pressable
        onPress={handlePress}
        disabled={!editable}
        style={[
          styles.paper,
          isFocused && editable && styles.paperFocused,
        ]}
      >
        {editable ? (
          <TextInput
            ref={inputRef}
            value={normalized}
            onChangeText={(text) =>
              onChangeText?.(text.slice(0, MAX_CONTENT_LENGTH))
            }
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            multiline
            maxLength={MAX_CONTENT_LENGTH}
            style={styles.hiddenInput}
            accessibilityLabel="일기 본문 200자 입력"
          />
        ) : null}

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
                const cellIndex = rowIdx * COLS + colIdx;
                const char = chars[cellIndex] ?? '';
                const isCursorCell =
                  editable && isFocused && cellIndex === chars.length;

                return (
                  <View
                    key={colIdx}
                    style={[
                      styles.cell,
                      colIdx === COLS - 1 && styles.lastCell,
                      isCursorCell && styles.cursorCell,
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

        {editable && chars.length === 0 && !isFocused ? (
          <View style={styles.placeholderOverlay} pointerEvents="none">
            <Text style={styles.placeholderText}>{placeholder}</Text>
          </View>
        ) : null}

        {overlaySlot ? (
          <View style={styles.overlaySlot} pointerEvents="none">
            {overlaySlot}
          </View>
        ) : null}
      </Pressable>

      <View style={styles.footer}>
        {editable ? (
          <Text style={styles.helperText}>
            원고지를 눌러 내용을 입력하거나 수정하세요
          </Text>
        ) : (
          <View />
        )}
        <Text style={styles.counter}>
          {chars.length} / {MAX_CONTENT_LENGTH}자
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.xs,
  },
  paper: {
    position: 'relative',
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  paperFocused: {
    borderColor: DiaryColors.tertiary,
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  grid: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: DiaryColors.primaryContainer,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  cell: {
    flex: 1,
    height: 28,
    borderRightWidth: 1,
    borderRightColor: DiaryColors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lastCell: {
    borderRightWidth: 0,
  },
  cursorCell: {
    backgroundColor: DiaryColors.surfaceContainerLow,
  },
  cellText: {
    ...Typography.bodyMd,
    color: DiaryColors.onSurface,
    lineHeight: 20,
  },
  placeholderOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  placeholderText: {
    ...Typography.bodyMd,
    color: DiaryColors.outline,
    textAlign: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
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
  helperText: {
    ...Typography.labelSm,
    color: DiaryColors.onSurfaceVariant,
  },
  counter: {
    ...Typography.monoSm,
    color: DiaryColors.onSurfaceVariant,
  },
});
