/**
 * @file WeatherChips.tsx
 * @description
 * 일기 작성 화면에서 오늘의 날씨(맑음/흐림/눈/비/기타)를 캡슐 칩으로 선택하는 컴포넌트입니다.
 * '기타'를 선택하면 최대 10자까지 직접 입력할 수 있는 텍스트 필드와 글자 수 카운터가 하단에 노출됩니다.
 */

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { DiaryColors, Radius, Spacing, Typography } from '@/constants/theme';
import {
  MAX_WEATHER_CUSTOM_LENGTH,
  WEATHER_OPTIONS,
  WeatherType,
} from '@/types/diary';

interface WeatherChipsProps {
  selected: WeatherType;
  /** 'other' 선택 시 사용자가 입력한 커스텀 날씨 문자열 */
  customValue: string;
  onSelect: (weather: WeatherType) => void;
  onChangeCustom: (text: string) => void;
}

/**
 * 오늘의 날씨 선택 칩 (맑음/흐림/눈/비/기타 + 직접 입력)
 */
export function WeatherChips({
  selected,
  customValue,
  onSelect,
  onChangeCustom,
}: WeatherChipsProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.chipRow}>
        {WEATHER_OPTIONS.map((option) => {
          const isSelected = selected === option.type;
          return (
            <Pressable
              key={option.type}
              onPress={() => onSelect(option.type)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              style={({ pressed }) => [
                styles.chip,
                isSelected ? styles.chipSelected : styles.chipUnselected,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={option.iconName as keyof typeof Ionicons.glyphMap}
                size={16}
                color={
                  isSelected
                    ? DiaryColors.onSecondary
                    : DiaryColors.onSurfaceVariant
                }
              />
              <Text
                style={[
                  styles.chipLabel,
                  isSelected
                    ? styles.chipLabelSelected
                    : styles.chipLabelUnselected,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* '기타' 날씨 선택 시에만 최대 10자 직접 입력 필드 및 카운터 노출 */}
      {selected === 'other' ? (
        <View style={styles.customBox}>
          <TextInput
            value={customValue}
            onChangeText={(text) =>
              // 모바일 키보드 붙여넣기 등에서도 10자 제한을 강제하기 위해 slice 적용
              onChangeCustom(text.slice(0, MAX_WEATHER_CUSTOM_LENGTH))
            }
            placeholder="날씨를 직접 적어주세요 (예: 선선함)"
            placeholderTextColor={DiaryColors.outline}
            maxLength={MAX_WEATHER_CUSTOM_LENGTH}
            style={styles.customInput}
          />
          <Text style={styles.counter}>
            {customValue.length} / {MAX_WEATHER_CUSTOM_LENGTH}자
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.full,
  },
  chipSelected: {
    backgroundColor: DiaryColors.secondary,
    borderWidth: 2,
    borderColor: DiaryColors.onSurface,
  },
  chipUnselected: {
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: DiaryColors.outlineVariant,
  },
  pressed: {
    opacity: 0.8,
  },
  chipLabel: {
    ...Typography.labelSm,
  },
  chipLabelSelected: {
    color: DiaryColors.onSecondary,
    fontWeight: '700',
  },
  chipLabelUnselected: {
    color: DiaryColors.onSurfaceVariant,
  },
  customBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderColor: DiaryColors.outlineVariant,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
  },
  customInput: {
    flex: 1,
    ...Typography.bodyMd,
    color: DiaryColors.onSurface,
    padding: 0,
  },
  counter: {
    ...Typography.monoSm,
    color: DiaryColors.onSurfaceVariant,
  },
});
