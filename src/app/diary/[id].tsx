/**
 * @file diary/[id].tsx
 * @description
 * 선택한 날짜(`id`: "YYYY-MM-DD")의 그림일기를 상세 조회하는 '일기 보기' 화면입니다 (`05_view_diary.html`).
 * - 날짜 및 날씨 메타 정보, 첨부 사진, 일기 제목, 읽기 전용 200자 원고지 + 대형 `참! 잘했어요` 도장 표시
 * - 하단 `고쳐 쓰기`(`/write?date=...` 이동) 및 `지우기`(삭제 확인 모달 → 스토어·로컬 사진 삭제) 제공
 */

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DiaryButton } from '@/components/diary/DiaryButton';
import { DiaryHeader } from '@/components/diary/DiaryHeader';
import { GoodJobStamp } from '@/components/diary/GoodJobStamp';
import { ManuscriptGrid } from '@/components/diary/ManuscriptGrid';
import { DiaryColors, Radius, Spacing, Typography } from '@/constants/theme';
import { useDiaryStore } from '@/store/useDiaryStore';
import { WEATHER_OPTIONS, getWeatherLabel } from '@/types/diary';
import { formatKoreanFullDate } from '@/utils/date';

export default function ViewDiaryScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const dateKey = typeof params.id === 'string' ? params.id : '';

  const entry = useDiaryStore((state) =>
    dateKey ? state.getEntryByDate(dateKey) : undefined
  );
  const deleteEntry = useDiaryStore((state) => state.deleteEntry);

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!entry) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <DiaryHeader title="일기 보기" />
        <View style={styles.notFoundBox}>
          <Text style={styles.notFoundText}>
            해당 날짜의 그림일기를 찾을 수 없어요.
          </Text>
          <DiaryButton
            label="홈으로 돌아가기"
            onPress={() => router.replace('/')}
          />
        </View>
      </SafeAreaView>
    );
  }

  const weatherOpt = WEATHER_OPTIONS.find((w) => w.type === entry.weather);
  const weatherLabel = getWeatherLabel(entry.weather, entry.weatherCustom);

  /** 삭제 확인 모달에서 '지우기' 확정 시 일기와 연결된 로컬 이미지까지 함께 삭제 후 홈으로 이동 */
  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);
      await deleteEntry(entry.date);
      setDeleteModalVisible(false);
      router.replace('/');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <DiaryHeader
        title="일기 보기"
        rightSlot={
          <Pressable
            onPress={() => router.push('/list')}
            accessibilityRole="button"
            accessibilityLabel="일기 목록"
            style={({ pressed }) => [
              styles.listIconBtn,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="list"
              size={20}
              color={DiaryColors.onSurface}
            />
          </Pressable>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 날짜 & 날씨 메타 카드 */}
        <View style={styles.metaBar}>
          <View style={styles.metaDateGroup}>
            <Ionicons
              name="calendar-outline"
              size={16}
              color={DiaryColors.onSurfaceVariant}
            />
            <Text style={styles.metaDateText}>
              {formatKoreanFullDate(entry.date)}
            </Text>
          </View>

          <View style={styles.weatherBadge}>
            <Ionicons
              name={
                (weatherOpt?.iconName ??
                  'sunny-outline') as keyof typeof Ionicons.glyphMap
              }
              size={15}
              color={DiaryColors.tertiary}
            />
            <Text style={styles.weatherBadgeText}>{weatherLabel}</Text>
          </View>
        </View>

        {/* 오늘의 사진 */}
        <View style={styles.photoCard}>
          <Image
            source={{ uri: entry.imageUri }}
            style={styles.photoImage}
            contentFit="cover"
          />
        </View>

        {/* 일기 제목 */}
        <View style={styles.titleCard}>
          <Text style={styles.titleLabel}>제목</Text>
          <Text style={styles.titleText}>{entry.title}</Text>
        </View>

        {/* 200자 원고지 + 참! 잘했어요 도장 */}
        <ManuscriptGrid
          value={entry.content}
          editable={false}
          overlaySlot={<GoodJobStamp variant="large" />}
        />

        {/* 하단 액션 (고쳐 쓰기 / 지우기) */}
        <View style={styles.actionRow}>
          <DiaryButton
            label="고쳐 쓰기"
            iconName="create-outline"
            variant="secondary"
            onPress={() => router.push(`/write?date=${entry.date}`)}
            style={styles.actionBtn}
          />
          <DiaryButton
            label="지우기"
            iconName="trash-outline"
            variant="danger"
            onPress={() => setDeleteModalVisible(true)}
            style={styles.actionBtn}
          />
        </View>
      </ScrollView>

      {/* 삭제 확인 모달 */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>이 일기를 지울까요?</Text>
            <Text style={styles.modalDesc}>
              지운 일기는 다시 되돌릴 수 없어요.
            </Text>

            <View style={styles.modalActions}>
              <DiaryButton
                label="취소"
                variant="secondary"
                onPress={() => setDeleteModalVisible(false)}
                style={styles.modalBtn}
              />
              <DiaryButton
                label={isDeleting ? '지우는 중...' : '지우기'}
                variant="danger"
                disabled={isDeleting}
                onPress={handleConfirmDelete}
                style={styles.modalBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: DiaryColors.surface,
  },
  listIconBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: DiaryColors.onSurface,
    backgroundColor: DiaryColors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  scrollContent: {
    paddingHorizontal: Spacing.pageMargin,
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
  },
  metaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
  },
  metaDateGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  metaDateText: {
    ...Typography.monoSm,
    color: DiaryColors.onSurface,
  },
  weatherBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: DiaryColors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: DiaryColors.outlineVariant,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  weatherBadgeText: {
    ...Typography.labelSm,
    color: DiaryColors.onSurface,
  },
  photoCard: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  titleCard: {
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    gap: 2,
  },
  titleLabel: {
    ...Typography.labelSm,
    color: DiaryColors.onSurfaceVariant,
  },
  titleText: {
    ...Typography.headlineMd,
    color: DiaryColors.onSurface,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  actionBtn: {
    flex: 1,
  },
  notFoundBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  notFoundText: {
    ...Typography.titleMd,
    color: DiaryColors.onSurfaceVariant,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(25, 28, 30, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  modalTitle: {
    ...Typography.headlineMd,
    color: DiaryColors.onSurface,
  },
  modalDesc: {
    ...Typography.bodyMd,
    color: DiaryColors.onSurfaceVariant,
    marginBottom: Spacing.sm,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  modalBtn: {
    flex: 1,
  },
});
