/**
 * @file useDiaryStore.ts
 * @description
 * 오늘사진 그림일기 앱의 전역 상태 관리 스토어입니다.
 * Zustand와 `persist` 미들웨어 + `AsyncStorage`를 결합해 모든 일기 데이터를 기기에 영구 저장하며,
 * 앱 시작 시 스토리지 복원(Hydration) 완료 여부를 `hasHydrated` 플래그로 제공합니다.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { INITIAL_MOCK_ENTRIES, MOCK_SEED_VERSION } from '@/mocks/diaryMocks';
import {
  DiaryEntry,
  DiaryInput,
  MAX_CONTENT_LENGTH,
  MAX_WEATHER_CUSTOM_LENGTH,
} from '@/types/diary';
import { toMonthKey } from '@/utils/date';
import { deleteDiaryImage, saveDiaryImage } from '@/utils/imageStorage';

/** Zustand 일기 스토어 상태 및 액션 인터페이스 */
interface DiaryState {
  /** 날짜 키("YYYY-MM-DD")를 키로 사용하는 일기 맵 (하루 1편 규칙 보장) */
  entries: Record<string, DiaryEntry>;
  /** AsyncStorage에서 초기 데이터 복원이 완료되었는지 여부 (`_layout.tsx` 로딩 화면 제어에 사용) */
  hasHydrated: boolean;
  /** 기능 테스트용 초기 목업 데이터가 1회 이상 주입되었는지 여부 */
  hasSeededMocks: boolean;
  /** 주입된 목업 데이터 버전 (이전 SVG 목업을 실사 사진으로 자동 업그레이드할 때 사용) */
  mockSeedVersion: number;
  setHasHydrated: (value: boolean) => void;
  /** 최초 실행(저장소 비어 있음) 시 목업 데이터 5건을 1회 자동 주입 */
  seedInitialMocksIfNeeded: () => void;
  /** 일기 저장 또는 덮어쓰기 (날짜 ID 기준 하루 1편) */
  saveEntry: (input: DiaryInput) => Promise<DiaryEntry>;
  /** 기존 일기 삭제 (연결된 로컬 이미지 파일 함께 정리) */
  deleteEntry: (dateKey: string) => Promise<void>;
  /** 특정 날짜("YYYY-MM-DD") 일기 단건 조회 */
  getEntryByDate: (dateKey: string) => DiaryEntry | undefined;
  /** 특정 월("YYYY-MM")에 작성된 일기 목록 (최신순) */
  getEntriesByMonth: (monthKey: string) => DiaryEntry[];
  /** 전체 일기 목록 (최신순) */
  getAllEntriesSorted: () => DiaryEntry[];
}

export const useDiaryStore = create<DiaryState>()(
  persist(
    (set, get) => ({
      entries: {},
      hasHydrated: false,
      hasSeededMocks: false,
      mockSeedVersion: 0,

      setHasHydrated: (value) => set({ hasHydrated: value }),

      seedInitialMocksIfNeeded: () => {
        const { hasSeededMocks, mockSeedVersion, entries } = get();

        // 최초 실행(저장소 비어 있음): 초기 목업 5건 전체 주입
        if (!hasSeededMocks && Object.keys(entries).length === 0) {
          set({
            entries: { ...INITIAL_MOCK_ENTRIES },
            hasSeededMocks: true,
            mockSeedVersion: MOCK_SEED_VERSION,
          });
          return;
        }

        // 이전 버전 목업이 남아 있는 경우 최신 사진 URI 및 200자 샘플 본문으로 자동 갱신
        if (mockSeedVersion < MOCK_SEED_VERSION) {
          let updated = false;
          const nextEntries = { ...entries };

          for (const [dateKey, mockEntry] of Object.entries(INITIAL_MOCK_ENTRIES)) {
            const existing = nextEntries[dateKey];
            if (!existing) {
              continue;
            }

            const needsPhotoUpdate =
              existing.imageUri.startsWith('data:image/svg+xml');
            const needsContentUpdate =
              mockSeedVersion < 3 &&
              existing.createdAt === existing.updatedAt &&
              existing.content !== mockEntry.content;

            if (needsPhotoUpdate || needsContentUpdate) {
              nextEntries[dateKey] = {
                ...existing,
                imageUri: needsPhotoUpdate ? mockEntry.imageUri : existing.imageUri,
                content: needsContentUpdate ? mockEntry.content : existing.content,
              };
              updated = true;
            }
          }

          set({
            entries: updated ? nextEntries : entries,
            hasSeededMocks: true,
            mockSeedVersion: MOCK_SEED_VERSION,
          });
        }
      },

      /**
       * 일기 신규 저장 또는 기존 날짜 일기 덮어쓰기:
       * 1) 임시 캐시 이미지를 앱 내부 영구 디렉터리로 복사
       * 2) 수정 시 기존 사진이 다른 파일로 교체되었으면 이전 이미지 파일 삭제
       * 3) 본문(200자)·기타 날씨(10자) 길이 정규화 후 스토어 및 AsyncStorage 반영
       */
      saveEntry: async (input) => {
        const existing = get().entries[input.date];
        const persistedImageUri = await saveDiaryImage(input.imageUri, input.date);

        // 기존 이미지가 다른 파일로 교체된 경우 이전 내부 파일 정리
        if (existing?.imageUri && existing.imageUri !== persistedImageUri) {
          await deleteDiaryImage(existing.imageUri);
        }

        const now = new Date().toISOString();
        const sanitizedContent = input.content.slice(0, MAX_CONTENT_LENGTH);
        const sanitizedWeatherCustom =
          input.weather === 'other' && input.weatherCustom
            ? input.weatherCustom.trim().slice(0, MAX_WEATHER_CUSTOM_LENGTH)
            : undefined;

        const nextEntry: DiaryEntry = {
          id: input.date,
          date: input.date,
          weather: input.weather,
          weatherCustom: sanitizedWeatherCustom,
          imageUri: persistedImageUri,
          title: input.title.trim(),
          content: sanitizedContent,
          // 수정 시 최초 작성 시각(createdAt)은 유지하고 updatedAt만 갱신
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
        };

        set((state) => ({
          entries: {
            ...state.entries,
            [input.date]: nextEntry,
          },
        }));

        return nextEntry;
      },

      /** 대상 날짜의 일기와 연결된 로컬 이미지 파일을 먼저 정리한 뒤 스토어에서 제거 */
      deleteEntry: async (dateKey) => {
        const target = get().entries[dateKey];
        if (!target) {
          return;
        }

        await deleteDiaryImage(target.imageUri);

        set((state) => {
          const nextEntries = { ...state.entries };
          delete nextEntries[dateKey];
          return { entries: nextEntries };
        });
      },

      getEntryByDate: (dateKey) => get().entries[dateKey],

      getEntriesByMonth: (monthKey) =>
        Object.values(get().entries)
          .filter((entry) => toMonthKey(entry.date) === monthKey)
          .sort((a, b) => b.date.localeCompare(a.date)),

      getAllEntriesSorted: () =>
        Object.values(get().entries).sort((a, b) =>
          b.date.localeCompare(a.date)
        ),
    }),
    {
      name: 'picture-diary-storage-v1',
      storage: createJSONStorage(() => AsyncStorage),
      // `hasHydrated` 같은 런타임 제어 플래그는 제외하고 영구 상태만 디스크에 직렬화
      partialize: (state) => ({
        entries: state.entries,
        hasSeededMocks: state.hasSeededMocks,
        mockSeedVersion: state.mockSeedVersion,
      }),
      onRehydrateStorage: () => (state) => {
        state?.seedInitialMocksIfNeeded();
        state?.setHasHydrated(true);
      },
    }
  )
);
