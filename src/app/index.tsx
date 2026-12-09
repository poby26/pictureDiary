/**
 * @file index.tsx
 * @description
 * 앱의 메인 진입 화면인 '홈 - 달력' 화면입니다 (`02_home_calendar.html`).
 * - 상단 앱 바: 브랜드 아이콘/타이틀 및 전체 일기 목록(`/list`) 이동 버튼
 * - 오늘 일기 CTA 카드 & 상태 카드: 오늘 작성 여부에 따라 '일기 쓰기' 또는 '오늘 일기 보기' 안내
 * - 월간 달력: 월 이동, 작성 완료 날짜에 `참! 잘했어요` 소형 도장 표시(탭 시 상세 보기), 오늘 날짜 강조
 */

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/diary/AppIcon';
import { GoodJobStamp } from '@/components/diary/GoodJobStamp';
import { DiaryColors, Radius, Spacing, Typography } from '@/constants/theme';
import { useDiaryStore } from '@/store/useDiaryStore';
import { WEATHER_OPTIONS, getWeatherLabel } from '@/types/diary';
import {
  buildMonthCalendar,
  formatDotDate,
  formatYearMonthLabel,
  toDateKey,
  toMonthKey,
} from '@/utils/date';

const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'] as const;

export default function HomeCalendarScreen() {
  const entries = useDiaryStore((state) => state.entries);

  // 시스템 현재 시각을 기준으로 오늘 날짜 키("YYYY-MM-DD")와 달력 초기 연·월을 계산
  const now = new Date();
  const todayKey = toDateKey(now);
  // 사용자가 달력 상단 화살표로 탐색 중인 연/월 상태
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1);

  // 오늘 날짜 일기 존재 여부에 따라 CTA 카드 노출 및 오늘 상태 카드 UI를 분기
  const todayEntry = entries[todayKey];
  const todayWeatherOpt = todayEntry
    ? WEATHER_OPTIONS.find((w) => w.type === todayEntry.weather)
    : undefined;
  const todayWeatherLabel = todayEntry
    ? getWeatherLabel(todayEntry.weather, todayEntry.weatherCustom)
    : '';
  const monthKey = `${viewYear}-${String(viewMonth).padStart(2, '0')}`;

  /** 현재 보고 있는 달력 월("YYYY-MM")에 작성된 총 일기 편수 집계 */
  const monthCount = useMemo(
    () =>
      Object.values(entries).filter(
        (entry) => toMonthKey(entry.date) === monthKey
      ).length,
    [entries, monthKey]
  );

  /** 일요일(0)~토요일(6) 기준 7열 달력 셀 배열 생성 (앞쪽 빈 칸은 null) */
  const calendarCells = useMemo(
    () => buildMonthCalendar(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  /** 달력을 이전 달로 이동 (1월인 경우 전년 12월로 롤오버) */
  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  /** 달력을 다음 달로 이동 (12월인 경우 다음 해 1월로 롤오버) */
  const handleNextMonth = () => {
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  /** 상단 CTA 카드 클릭 시 오늘 일기 작성 또는 기존 일기 보기 화면으로 이동 */
  const handlePrimaryAction = () => {
    if (todayEntry) {
      router.push(`/diary/${todayKey}`);
    } else {
      router.push('/write');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 상단 앱 바 */}
        <View style={styles.topBar}>
          <View style={styles.brandGroup}>
            <AppIcon variant="bar" />
            <Text style={styles.brandTitle}>오늘사진일기</Text>
          </View>

          <Pressable
            onPress={() => router.push('/list')}
            accessibilityRole="button"
            accessibilityLabel="일기 목록 보기"
            style={({ pressed }) => [
              styles.listButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="list"
              size={18}
              color={DiaryColors.onSurface}
            />
            <Text style={styles.listButtonText}>목록</Text>
          </Pressable>
        </View>

        {/* 상단 주요 CTA 카드 (오늘 작성한 일기가 없을 때만 표시) */}
        {!todayEntry ? (
          <Pressable
            onPress={handlePrimaryAction}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.ctaCard,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.ctaLeft}>
              <View style={styles.ctaIconBadge}>
                <Ionicons
                  name="create-outline"
                  size={22}
                  color={DiaryColors.onSurface}
                />
              </View>
              <View style={styles.ctaTextGroup}>
                <Text style={styles.ctaTitle}>일기 쓰기</Text>
                <Text style={styles.ctaSubtitle}>
                  오늘의 사진과 하루의 기록
                </Text>
              </View>
            </View>
            <Ionicons
              name="arrow-forward"
              size={20}
              color={DiaryColors.onSurface}
            />
          </Pressable>
        ) : null}

        {/* 오늘 상태 카드 */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Text style={styles.statusDate}>{formatDotDate(todayKey)}</Text>
            <View
              style={[
                styles.statusBadge,
                todayEntry ? styles.statusBadgeDone : styles.statusBadgeEmpty,
              ]}
            >
              <Text style={styles.statusBadgeText}>
                {todayEntry ? '오늘 작성 완료' : '하루 1편 작성 가능'}
              </Text>
            </View>
          </View>

          {todayEntry ? (
            <Pressable
              onPress={() => router.push(`/diary/${todayEntry.date}`)}
              accessibilityRole="button"
              accessibilityLabel={`오늘 일기 보기: ${todayEntry.title}`}
              style={({ pressed }) => [
                styles.statusEntryRow,
                pressed && styles.pressed,
              ]}
            >
              {todayEntry.imageUri ? (
                <Image
                  source={{ uri: todayEntry.imageUri }}
                  style={styles.statusEntryThumb}
                  contentFit="cover"
                />
              ) : null}

              <View style={styles.statusEntryBody}>
                <Text style={styles.statusEntryTitle} numberOfLines={1}>
                  {todayEntry.title}
                </Text>
              </View>

              <View style={styles.weatherPill}>
                <Ionicons
                  name={
                    (todayWeatherOpt?.iconName ??
                      'sunny-outline') as keyof typeof Ionicons.glyphMap
                  }
                  size={14}
                  color={DiaryColors.tertiary}
                />
                <Text style={styles.weatherPillText}>{todayWeatherLabel}</Text>
              </View>
            </Pressable>
          ) : (
            <>
              <Text style={styles.statusTitle}>
                오늘의 사진일기가 비어 있어요
              </Text>
              <Text style={styles.statusDesc}>
                사진 한 장과 오늘 하루를 기록해 보세요.
              </Text>
            </>
          )}
        </View>

        {/* 월간 달력 카드 */}
        <View style={styles.calendarCard}>
          <View style={styles.calendarHeader}>
            <Pressable
              onPress={handlePrevMonth}
              accessibilityRole="button"
              accessibilityLabel="이전 달"
              style={({ pressed }) => [
                styles.monthNavBtn,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="chevron-back"
                size={18}
                color={DiaryColors.onSurface}
              />
            </Pressable>

            <View style={styles.monthTitleGroup}>
              <Text style={styles.monthTitle}>
                {formatYearMonthLabel(viewYear, viewMonth)}
              </Text>
              <View style={styles.monthCountBadge}>
                <Text style={styles.monthCountText}>{monthCount}편</Text>
              </View>
            </View>

            <Pressable
              onPress={handleNextMonth}
              accessibilityRole="button"
              accessibilityLabel="다음 달"
              style={({ pressed }) => [
                styles.monthNavBtn,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="chevron-forward"
                size={18}
                color={DiaryColors.onSurface}
              />
            </Pressable>
          </View>

          {/* 요일 헤더 */}
          <View style={styles.weekdayRow}>
            {WEEKDAY_LABELS.map((label, idx) => (
              <View key={label} style={styles.weekdayCell}>
                <Text
                  style={[
                    styles.weekdayText,
                    idx === 0 && styles.sundayText,
                    idx === 6 && styles.saturdayText,
                  ]}
                >
                  {label}
                </Text>
              </View>
            ))}
          </View>

          {/* 날짜 그리드: 빈 칸(null) / 작성 완료(도장) / 오늘 날짜(강조 배지) 3가지 상태로 렌더링 */}
          <View style={styles.daysGrid}>
            {calendarCells.map((cell, index) => {
              if (!cell) {
                return <View key={`empty-${index}`} style={styles.dayCell} />;
              }

              const entry = entries[cell.dateKey];
              const isToday = cell.dateKey === todayKey;

              // 작성 완료 날짜는 상세 보기로, 미작성 오늘 날짜는 일기 작성 화면으로 이동
              const handlePressDay = () => {
                if (entry) {
                  router.push(`/diary/${cell.dateKey}`);
                } else if (isToday) {
                  router.push('/write');
                }
              };

              return (
                <Pressable
                  key={cell.dateKey}
                  onPress={handlePressDay}
                  disabled={!entry && !isToday}
                  style={({ pressed }) => [
                    styles.dayCell,
                    entry && styles.dayCellWritten,
                    !entry && isToday && styles.dayCellToday,
                    pressed && (entry || isToday) && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayNumber,
                      index % 7 === 0 && styles.sundayText,
                      index % 7 === 6 && styles.saturdayText,
                    ]}
                  >
                    {cell.day}
                  </Text>

                  {entry ? (
                    <View style={styles.stampCenter}>
                      <GoodJobStamp variant="compact" />
                    </View>
                  ) : isToday ? (
                    <View style={styles.todayPill}>
                      <Text style={styles.todayPillText}>오늘</Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          {/* 달력 범례 */}
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.legendDotWritten]} />
              <Text style={styles.legendText}>작성 완료</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.legendDotToday]} />
              <Text style={styles.legendText}>오늘</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: DiaryColors.surface,
  },
  scrollContent: {
    paddingHorizontal: Spacing.pageMargin,
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.sm,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  brandTitle: {
    ...Typography.headlineLg,
    color: DiaryColors.onSurface,
  },
  listButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: DiaryColors.onSurface,
    backgroundColor: DiaryColors.surfaceContainerLowest,
  },
  listButtonText: {
    ...Typography.labelLg,
    color: DiaryColors.onSurface,
  },
  ctaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: DiaryColors.primary,
    borderWidth: 2,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  ctaCardCompleted: {
    backgroundColor: DiaryColors.primaryContainer,
  },
  ctaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
    paddingRight: Spacing.sm,
  },
  ctaIconBadge: {
    width: 42,
    height: 42,
    borderRadius: Radius.default,
    borderWidth: 1.5,
    borderColor: DiaryColors.onSurface,
    backgroundColor: DiaryColors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaTextGroup: {
    flex: 1,
    gap: 2,
  },
  ctaTitle: {
    ...Typography.headlineMd,
    color: DiaryColors.onSurface,
  },
  ctaSubtitle: {
    ...Typography.bodyMd,
    color: DiaryColors.onSurfaceVariant,
  },
  statusCard: {
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  statusDate: {
    ...Typography.monoSm,
    color: DiaryColors.onSurfaceVariant,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: DiaryColors.onSurface,
  },
  statusBadgeEmpty: {
    backgroundColor: DiaryColors.surfaceContainerLow,
  },
  statusBadgeDone: {
    backgroundColor: DiaryColors.secondaryContainer,
  },
  statusBadgeText: {
    ...Typography.labelSm,
    color: DiaryColors.onSurface,
  },
  statusTitle: {
    ...Typography.titleMd,
    color: DiaryColors.onSurface,
    marginTop: 2,
  },
  statusDesc: {
    ...Typography.bodyMd,
    color: DiaryColors.onSurfaceVariant,
  },
  statusEntryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: DiaryColors.outlineVariant,
  },
  statusEntryThumb: {
    width: 54,
    height: 54,
    borderRadius: Radius.default,
    borderWidth: 1,
    borderColor: DiaryColors.outlineVariant,
  },
  statusEntryBody: {
    flex: 1,
  },
  statusEntryTitle: {
    ...Typography.headlineMd,
    fontSize: 18,
    color: DiaryColors.onSurface,
  },
  weatherPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: DiaryColors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: DiaryColors.outlineVariant,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  weatherPillText: {
    ...Typography.labelSm,
    color: DiaryColors.onSurfaceVariant,
  },
  calendarCard: {
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthNavBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.default,
    borderWidth: 1.5,
    borderColor: DiaryColors.outlineVariant,
    backgroundColor: DiaryColors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  monthTitle: {
    ...Typography.headlineMd,
    color: DiaryColors.onSurface,
  },
  monthCountBadge: {
    backgroundColor: DiaryColors.surfaceContainer,
    borderWidth: 1,
    borderColor: DiaryColors.primaryContainer,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  monthCountText: {
    ...Typography.monoSm,
    color: DiaryColors.onPrimaryContainer,
  },
  weekdayRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: DiaryColors.outlineVariant,
    paddingBottom: Spacing.xs,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekdayText: {
    ...Typography.labelSm,
    color: DiaryColors.onSurfaceVariant,
  },
  sundayText: {
    color: DiaryColors.error,
  },
  saturdayText: {
    color: DiaryColors.tertiary,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.2857%',
    height: 52,
    padding: 3,
    borderRadius: Radius.sm,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  dayCellWritten: {
    backgroundColor: DiaryColors.surfaceContainer,
    borderWidth: 1,
    borderColor: DiaryColors.tertiary,
  },
  dayCellToday: {
    backgroundColor: DiaryColors.secondaryContainer,
    borderWidth: 1.5,
    borderColor: DiaryColors.onSurface,
  },
  dayNumber: {
    ...Typography.monoSm,
    fontSize: 11,
    color: DiaryColors.onSurface,
  },
  stampCenter: {
    alignSelf: 'center',
    marginTop: -6,
  },
  todayPill: {
    alignSelf: 'center',
    backgroundColor: DiaryColors.crayonGreen,
    borderRadius: Radius.full,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  todayPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: DiaryColors.onSecondaryContainer,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: Spacing.md,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: DiaryColors.surfaceDim,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 3,
    borderWidth: 1,
  },
  legendDotWritten: {
    backgroundColor: DiaryColors.surfaceContainer,
    borderColor: DiaryColors.tertiary,
  },
  legendDotToday: {
    backgroundColor: DiaryColors.secondaryContainer,
    borderColor: DiaryColors.onSurface,
  },
  legendText: {
    ...Typography.labelSm,
    color: DiaryColors.onSurfaceVariant,
  },
  pressed: {
    opacity: 0.8,
  },
});
