/**
 * @file list.tsx
 * @description
 * 작성된 모든 그림일기를 최신순·월별로 묶어 보여주는 '일기 목록' 화면입니다 (`04_diary_list.html`).
 * 상단에 총 일기 편수를 표시하며, 작성된 일기가 없을 때는 빈 상태 안내와 작성 유도 버튼을 노출합니다.
 */

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DiaryButton } from '@/components/diary/DiaryButton';
import { DiaryHeader } from '@/components/diary/DiaryHeader';
import { DiaryColors, Radius, Spacing, Typography } from '@/constants/theme';
import { useDiaryStore } from '@/store/useDiaryStore';
import {
  DiaryEntry,
  WEATHER_OPTIONS,
  getWeatherLabel,
} from '@/types/diary';
import {
  formatDotDate,
  formatMonthKeyLabel,
  toMonthKey,
} from '@/utils/date';

/** 월별 섹션 그룹 렌더링용 데이터 구조 */
interface MonthGroup {
  monthKey: string;
  label: string;
  items: DiaryEntry[];
}

export default function DiaryListScreen() {
  const entriesMap = useDiaryStore((state) => state.entries);

  /** 전체 일기 맵을 날짜 내림차순(최신순) 배열로 변환 */
  const allEntries = useMemo(
    () =>
      Object.values(entriesMap).sort((a, b) => b.date.localeCompare(a.date)),
    [entriesMap]
  );

  /** 일기를 최신순으로 정렬한 뒤 "YYYY-MM" 키 기준으로 월별 섹션 그룹 생성 */
  const monthGroups = useMemo<MonthGroup[]>(() => {
    // Map 삽입 순서를 활용해 최신 월이 상단에 오도록 그룹핑
    const map = new Map<string, DiaryEntry[]>();
    for (const entry of allEntries) {
      const mKey = toMonthKey(entry.date);
      const list = map.get(mKey) ?? [];
      list.push(entry);
      map.set(mKey, list);
    }
    return Array.from(map.entries()).map(([monthKey, items]) => ({
      monthKey,
      label: formatMonthKeyLabel(monthKey),
      items,
    }));
  }, [allEntries]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <DiaryHeader
        title="일기 목록"
        rightSlot={
          <View style={styles.totalBadge}>
            <Text style={styles.totalBadgeText}>총 {allEntries.length}편</Text>
          </View>
        }
      />

      {/* 작성된 일기가 없을 때는 빈 상태 카드와 오늘 일기 쓰기 버튼을 노출 */}
      {allEntries.length === 0 ? (
        <View style={styles.emptyWrapper}>
          <View style={styles.emptyCard}>
            <Ionicons
              name="book-outline"
              size={36}
              color={DiaryColors.tertiary}
            />
            <Text style={styles.emptyTitle}>아직 작성한 그림일기가 없어요</Text>
            <Text style={styles.emptyDesc}>
              오늘의 사진 한 장과 200자 원고지로 첫 번째 일기를 남겨보세요.
            </Text>
            <DiaryButton
              label="오늘 일기 쓰기"
              iconName="create-outline"
              onPress={() => router.replace('/write')}
              style={styles.emptyAction}
            />
          </View>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.helperGuide}>항목을 눌러 그림일기 보기</Text>

          {monthGroups.map((group) => (
            <View key={group.monthKey} style={styles.monthSection}>
              <Text style={styles.monthHeader}>{group.label}</Text>

              <View style={styles.cardList}>
                {group.items.map((item) => {
                  const weatherOpt = WEATHER_OPTIONS.find(
                    (w) => w.type === item.weather
                  );
                  const weatherLabel = getWeatherLabel(
                    item.weather,
                    item.weatherCustom
                  );

                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => router.push(`/diary/${item.date}`)}
                      accessibilityRole="button"
                      style={({ pressed }) => [
                        styles.entryCard,
                        pressed && styles.pressed,
                      ]}
                    >
                      {item.imageUri ? (
                        <Image
                          source={{ uri: item.imageUri }}
                          style={styles.thumbnail}
                          contentFit="cover"
                        />
                      ) : null}

                      <View style={styles.entryBody}>
                        <Text style={styles.entryDate}>
                          {formatDotDate(item.date)}
                        </Text>
                        <Text style={styles.entryTitle} numberOfLines={1}>
                          {item.title}
                        </Text>
                      </View>

                      <View style={styles.weatherPill}>
                        <Ionicons
                          name={
                            (weatherOpt?.iconName ??
                              'sunny-outline') as keyof typeof Ionicons.glyphMap
                          }
                          size={14}
                          color={DiaryColors.tertiary}
                        />
                        <Text style={styles.weatherPillText}>
                          {weatherLabel}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: DiaryColors.surface,
  },
  totalBadge: {
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  totalBadgeText: {
    ...Typography.monoSm,
    color: DiaryColors.onSurface,
  },
  scrollContent: {
    paddingHorizontal: Spacing.pageMargin,
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
  },
  helperGuide: {
    ...Typography.labelSm,
    color: DiaryColors.onSurfaceVariant,
  },
  monthSection: {
    gap: Spacing.sm,
  },
  monthHeader: {
    ...Typography.headlineMd,
    color: DiaryColors.onSurface,
  },
  cardList: {
    gap: Spacing.sm,
  },
  entryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.md,
    padding: Spacing.sm,
  },
  thumbnail: {
    width: 54,
    height: 54,
    borderRadius: Radius.default,
    borderWidth: 1,
    borderColor: DiaryColors.outlineVariant,
  },
  entryBody: {
    flex: 1,
    gap: 2,
  },
  entryDate: {
    ...Typography.monoSm,
    color: DiaryColors.onSurfaceVariant,
  },
  entryTitle: {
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
  pressed: {
    opacity: 0.85,
  },
  emptyWrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.pageMargin,
  },
  emptyCard: {
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  emptyTitle: {
    ...Typography.titleMd,
    color: DiaryColors.onSurface,
  },
  emptyDesc: {
    ...Typography.bodyMd,
    color: DiaryColors.onSurfaceVariant,
    textAlign: 'center',
  },
  emptyAction: {
    marginTop: Spacing.sm,
    width: '100%',
  },
});
