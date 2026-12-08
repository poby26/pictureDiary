import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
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
import { formatKoreanFullDate, toDateKey } from '@/utils/date';

export default function WriteDiaryScreen() {
  const params = useLocalSearchParams<{ date?: string }>();
  const targetDateKey =
    typeof params.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : toDateKey();

  const existingEntry = useDiaryStore((state) =>
    state.getEntryByDate(targetDateKey)
  );
  const saveEntry = useDiaryStore((state) => state.saveEntry);

  const isEditMode = Boolean(existingEntry);

  const [weather, setWeather] = useState<WeatherType>(
    existingEntry?.weather ?? 'sunny'
  );
  const [weatherCustom, setWeatherCustom] = useState(
    existingEntry?.weatherCustom ?? ''
  );
  const [imageUri, setImageUri] = useState(existingEntry?.imageUri ?? '');
  const [title, setTitle] = useState(existingEntry?.title ?? '');
  const [content, setContent] = useState(existingEntry?.content ?? '');

  const [photoModalVisible, setPhotoModalVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handlePickFromCamera = async () => {
    setPhotoModalVisible(false);
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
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

    if (!result.canceled && result.assets[0]?.uri) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handlePickFromLibrary = async () => {
    setPhotoModalVisible(false);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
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
    }
  };

  const handleSubmit = async () => {
    if (!imageUri) {
      Alert.alert('사진을 넣어주세요', '오늘의 그림 영역을 눌러 사진을 담아주세요.');
      return;
    }
    if (!title.trim()) {
      Alert.alert('제목을 적어주세요', '오늘의 일기 제목을 입력해 주세요.');
      return;
    }
    if (!content.trim()) {
      Alert.alert('내용을 적어주세요', '원고지에 오늘의 일기를 적어주세요.');
      return;
    }
    if (weather === 'other' && !weatherCustom.trim()) {
      Alert.alert('날씨를 적어주세요', '기타 날씨 내용을 직접 입력해 주세요.');
      return;
    }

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
      router.replace(`/diary/${targetDateKey}`);
    } catch {
      Alert.alert('저장 실패', '일기를 저장하는 중 문제가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <DiaryHeader title={isEditMode ? '일기 고쳐 쓰기' : '일기 작성'} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* 날짜 (자동 입력, 읽기 전용) */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>날짜 (자동 입력)</Text>
            <View style={styles.readonlyDateBox}>
              <Ionicons
                name="calendar-outline"
                size={18}
                color={DiaryColors.onSurfaceVariant}
              />
              <Text style={styles.readonlyDateText}>
                {formatKoreanFullDate(targetDateKey)}
              </Text>
              <Ionicons
                name="lock-closed-outline"
                size={16}
                color={DiaryColors.onSurfaceVariant}
              />
            </View>
          </View>

          {/* 오늘의 날씨 */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>오늘의 날씨</Text>
            <WeatherChips
              selected={weather}
              customValue={weatherCustom}
              onSelect={setWeather}
              onChangeCustom={setWeatherCustom}
            />
          </View>

          {/* 오늘의 그림 (사진) */}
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
                      size={28}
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

          {/* 일기 제목 */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>일기 제목</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="오늘의 제목을 적어주세요"
              placeholderTextColor={DiaryColors.outline}
              maxLength={40}
              style={styles.titleInput}
            />
          </View>

          {/* 일기 내용 (원고지 200자) */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>일기 내용 (원고지 200자)</Text>
            <ManuscriptGrid
              value={content}
              editable
              onChangeText={setContent}
            />
          </View>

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
  fieldBlock: {
    gap: Spacing.xs,
  },
  fieldLabel: {
    ...Typography.labelSm,
    color: DiaryColors.onSurfaceVariant,
  },
  readonlyDateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: DiaryColors.surfaceContainerLow,
    borderWidth: 1.5,
    borderColor: DiaryColors.outlineVariant,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 11,
  },
  readonlyDateText: {
    flex: 1,
    ...Typography.monoSm,
    color: DiaryColors.onSurface,
  },
  photoBox: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: DiaryColors.onSurface,
    borderRadius: Radius.md,
    overflow: 'hidden',
    position: 'relative',
  },
  photoPreview: {
    width: '100%',
    height: '100%',
  },
  photoChangeBadge: {
    position: 'absolute',
    right: Spacing.sm,
    bottom: Spacing.sm,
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
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    padding: Spacing.md,
    backgroundColor: DiaryColors.surfaceContainerLow,
  },
  photoEmptyIcon: {
    width: 52,
    height: 52,
    borderRadius: Radius.full,
    backgroundColor: DiaryColors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderColor: DiaryColors.onSurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  photoEmptyTitle: {
    ...Typography.titleMd,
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
    borderColor: DiaryColors.outlineVariant,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 11,
    ...Typography.bodyMd,
    color: DiaryColors.onSurface,
  },
  submitButton: {
    marginTop: Spacing.sm,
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
    backgroundColor: DiaryColors.surface,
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
