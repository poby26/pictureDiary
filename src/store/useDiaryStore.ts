import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  DiaryEntry,
  DiaryInput,
  MAX_CONTENT_LENGTH,
  MAX_WEATHER_CUSTOM_LENGTH,
} from '@/types/diary';
import { toMonthKey } from '@/utils/date';
import { deleteDiaryImage, saveDiaryImage } from '@/utils/imageStorage';

interface DiaryState {
  entries: Record<string, DiaryEntry>;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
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

      setHasHydrated: (value) => set({ hasHydrated: value }),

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
      partialize: (state) => ({ entries: state.entries }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
