/**
 * @file write.tsx
 * @description
 * '일기 작성' 및 '일기 고쳐 쓰기' 화면입니다 (`03_write_diary.html`).
 * - 라우트 쿼리 `date`("YYYY-MM-DD")가 전달되고 해당 날짜 일기가 존재하면 수정 모드로 동작합니다.
 * - 날짜(읽기 전용 인라인), 날씨 칩(기타 직접 입력 포함), 사진 촬영/앨범 선택 모달,
 *   제목 입력, 분리된 입력창+200자 원고지 그리드, 유효성 검사 후 저장 기능을 제공합니다.
 */

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DiaryButton } from '@/components/diary/DiaryButton';
import { DiaryHeader } from '@/components/diary/DiaryHeader';
import { ManuscriptGrid } from '@/components/diary/ManuscriptGrid';
import { WeatherChips } from '@/components/diary/WeatherChips';
import { DiaryColors, Radius, Spacing, Typography } from '@/constants/theme';
import { useDiaryStore } from '@/store/useDiaryStore';
import { WeatherType } from '@/types/diary';
import { showAlert } from '@/utils/alert';
import { formatKoreanFullDate, toDateKey } from '@/utils/date';

export default function WriteDiaryScreen() {
  const params = useLocalSearchParams<{ date?: string }>();
  // URL 파라미터로 유효한 날짜 키가 넘어오면 해당 날짜를 대상으로, 아니면 오늘 날짜 사용
  const targetDateKey =
    typeof params.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : toDateKey();

  const existingEntry = useDiaryStore((state) =>
    state.getEntryByDate(targetDateKey)
  );
  const saveEntry = useDiaryStore((state) => state.saveEntry);

  const isEditMode = Boolean(existingEntry);

  // 수정 모드인 경우 기존 저장된 값으로 폼 초기값 설정 (신규 작성 시 기본 날씨는 'sunny')
  const [weather, setWeather] = useState<WeatherType>(
    existingEntry?.weather ?? 'sunny'
  );
  const [weatherCustom, setWeatherCustom] = useState(
    existingEntry?.weatherCustom ?? ''
  );
  const [imageUri, setImageUri] = useState(existingEntry?.imageUri ?? '');
  const [title, setTitle] = useState(existingEntry?.title ?? '');
  const [content, setContent] = useState(existingEntry?.content ?? '');

  // 사진 선택 방식 모달, 저장 중 중복 제출 방지, 인라인 유효성 오류 메시지 상태
  const [photoModalVisible, setPhotoModalVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  /** 카메라 권한 확인 후 직접 촬영 실행 (4:3 비율 편집 및 0.85 품질 압축 적용) */
  const handlePickFromCamera = async () => {
    setPhotoModalVisible(false);
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      showAlert(
        '카메라 권한 필요',
        '사진을 직접 촬영하려면 카메라 접근 권한이 필요합니다.'
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.85,
    });

    // 촬영이 취소되지 않고 유효한 URI가 반환된 경우 미리보기 갱신 및 오류 배너 해제
    if (!result.canceled && result.assets[0]?.uri) {
      setImageUri(result.assets[0].uri);
      setErrorMessage(null);
    }
  };

  /** 사진 라이브러리 권한 확인 후 앨범에서 이미지 선택 (4:3 비율 편집 적용) */
  const handlePickFromLibrary = async () => {
    setPhotoModalVisible(false);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showAlert(
        '앨범 권한 필요',
        '앨범에서 사진을 고르려면 사진 접근 권한이 필요합니다.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setImageUri(result.assets[0].uri);
      setErrorMessage(null);
    }
  };

  /**
   * 필수 항목(사진 → 제목 → 본문 → 기타 날씨)을 순서대로 검증한 뒤
   * Zustand 스토어에 영구 저장하고 해당 일기 보기 화면으로 교체 이동합니다.
   */
  const handleSubmit = async () => {
    if (!imageUri) {
      const msg = '오늘의 그림 영역을 눌러 사진을 담아주세요.';
      setErrorMessage(msg);
      showAlert('사진을 넣어주세요', msg);
      return;
    }
    if (!title.trim()) {
      const msg = '오늘의 일기 제목을 입력해 주세요.';
      setErrorMessage(msg);
      showAlert('제목을 적어주세요', msg);
      return;
    }
    if (!content.trim()) {
      const msg = '일기 내용을 입력해 주세요.';
      setErrorMessage(msg);
      showAlert('내용을 적어주세요', msg);
      return;
    }
    if (weather === 'other' && !weatherCustom.trim()) {
      const msg = '기타 날씨 내용을 직접 입력해 주세요.';
      setErrorMessage(msg);
      showAlert('날씨를 적어주세요', msg);
      return;
    }

    setErrorMessage(null);

    try {
      setIsSaving(true);
      await saveEntry({
        date: targetDateKey,
        weather,
        weatherCustom: weather === 'other' ? weatherCustom : undefined,
        imageUri,
        title,
        content,
      });
      // 뒤로 가기 시 작성 폼으로 되돌아가지 않도록 replace로 상세 화면 전환
      router.replace(`/diary/${targetDateKey}`);
    } catch {
      // 웹 localStorage 용량 초과 또는 파일 복사 실패 시 사용자 안내
      const msg =
        '일기를 저장하는 중 문제가 발생했습니다. 사진 용량이 너무 큰 경우 다른 사진을 선택해 주세요.';
      setErrorMessage(msg);
      showAlert('저장 실패', msg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <DiaryHeader
        title={isEditMode ? '일기 고쳐 쓰기' : '일기 작성'}
        centerTitle
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* 1. 날짜 (자동 입력, 인라인 텍스트 + 하단 구분선) */}
          <View style={styles.dateRow}>
            <Ionicons
              name="calendar-outline"
              size={18}
              color={DiaryColors.tertiary}
            />
            <Text style={styles.dateText}>
              {formatKoreanFullDate(targetDateKey)}
            </Text>
          </View>

          {/* 2. 오늘의 날씨 */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>오늘의 날씨</Text>
            <WeatherChips
              selected={weather}
              customValue={weatherCustom}
              onSelect={setWeather}
              onChangeCustom={setWeatherCustom}
            />
          </View>

          {/* 3. 오늘의 그림 (사진) */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>오늘의 그림 (사진)</Text>
            <Pressable
              onPress={() => setPhotoModalVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="사진 넣기"
              style={({ pressed }) => [
                styles.photoBox,
                pressed && styles.pressed,
              ]}
            >
              {imageUri ? (
                <>
                  <Image
                    source={{ uri: imageUri }}
                    style={styles.photoPreview}
                    contentFit="cover"
                  />
                  <View style={styles.photoChangeBadge}>
                    <Ionicons
                      name="camera-outline"
                      size={14}
                      color={DiaryColors.onSurface}
                    />
                    <Text style={styles.photoChangeText}>사진 바꾸기</Text>
                  </View>
                </>
              ) : (
                <View style={styles.photoEmpty}>
                  <View style={styles.photoEmptyIcon}>
                    <Ionicons
                      name="camera-outline"
                      size={26}
                      color={DiaryColors.tertiary}
                    />
                  </View>
                  <Text style={styles.photoEmptyTitle}>눌러서 사진 넣기</Text>
                  <Text style={styles.photoEmptyDesc}>
                    사진 촬영 또는 앨범에서 선택할 수 있어요
                  </Text>
                </View>
              )}
            </Pressable>
          </View>

          {/* 4. 일기 제목 */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>일기 제목</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="오늘 하루를 대표하는 제목을 적어주세요"
              placeholderTextColor={DiaryColors.onSurfaceVariant}
              maxLength={40}
              style={styles.titleInput}
            />
          </View>

          {/* 5. 일기 내용 (입력창 + 분리된 원고지 200자) */}
          <ManuscriptGrid
            value={content}
            editable
            onChangeText={(text) => {
              setContent(text);
              if (errorMessage) setErrorMessage(null);
            }}
          />

          {errorMessage ? (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={DiaryColors.onErrorContainer}
              />
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          ) : null}

          <DiaryButton
            label={isSaving ? '저장하는 중...' : '일기 제출'}
            iconName="send"
            onPress={handleSubmit}
            disabled={isSaving}
            style={styles.submitButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* 사진 넣기 모달 */}
      <Modal
        visible={photoModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPhotoModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setPhotoModalVisible(false)}
        >
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>사진 넣기</Text>
              <Pressable
                onPress={() => setPhotoModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="닫기"
                style={styles.modalCloseBtn}
              >
                <Ionicons
                  name="close"
                  size={20}
                  color={DiaryColors.onSurface}
                />
              </Pressable>
            </View>

            <View style={styles.modalActions}>
              <DiaryButton
                label="사진 촬영하기"
                iconName="camera-outline"
                variant="secondary"
                onPress={handlePickFromCamera}
              />
              <DiaryButton
                label="앨범에서 사진 선택"
                iconName="images-outline"
                variant="primary"
                onPress={handlePickFromLibrary}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: DiaryColors.surface,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.pageMargin,
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingBottom: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: DiaryColors.outlineVariant,
  },
  dateText: {
    ...Typography.headlineMd,
    color: DiaryColors.onSurface,
  },
  fieldBlock: {
    gap: Spacing.xs,
  },
  fieldLabel: {
    ...Typography.labelSm,
    color: DiaryColors.onSurfaceVariant,
  },
  photoBox: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    overflow: 'hidden',
    position: 'relative',
  },
  photoPreview: {
    width: '100%',
    height: '100%',
    borderRadius: Radius.sm,
  },
  photoChangeBadge: {
    position: 'absolute',
    right: Spacing.md,
    bottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  photoChangeText: {
    ...Typography.labelSm,
    color: DiaryColors.onSurface,
  },
  photoEmpty: {
    flex: 1,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: DiaryColors.outlineVariant,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    padding: Spacing.md,
  },
  photoEmptyIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
    backgroundColor: DiaryColors.surfaceVariant,
    borderWidth: 1,
    borderColor: DiaryColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  photoEmptyTitle: {
    ...Typography.headlineMd,
    color: DiaryColors.onSurface,
  },
  photoEmptyDesc: {
    ...Typography.bodyMd,
    color: DiaryColors.onSurfaceVariant,
    textAlign: 'center',
  },
  titleInput: {
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    ...Typography.headlineMd,
    color: DiaryColors.onSurface,
  },
  submitButton: {
    marginTop: Spacing.xs,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: DiaryColors.errorContainer,
    borderWidth: 1.5,
    borderColor: DiaryColors.error,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
  },
  errorBannerText: {
    flex: 1,
    ...Typography.labelSm,
    color: DiaryColors.onErrorContainer,
  },
  pressed: {
    opacity: 0.85,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(25, 28, 30, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: DiaryColors.onSurface,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: DiaryColors.outlineVariant,
  },
  modalTitle: {
    ...Typography.headlineMd,
    color: DiaryColors.onSurface,
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.default,
    borderWidth: 1.5,
    borderColor: DiaryColors.onSurface,
    backgroundColor: DiaryColors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalActions: {
    gap: Spacing.sm,
  },
});
