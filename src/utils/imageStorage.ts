/**
 * @file imageStorage.ts
 * @description
 * `expo-image-picker`로 선택한 임시 캐시 이미지를 앱 내부 영구 문서 디렉터리(`Paths.document/diary-images/`)로
 * 복사·보관하고, 일기 삭제/교체 시 더 이상 쓰지 않는 로컬 파일을 정리하는 유틸리티입니다.
 * Expo SDK 58의 객체 지향 `expo-file-system` API (`Paths`, `Directory`, `File`)를 사용합니다.
 */

import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

const IMAGE_DIR_NAME = 'diary-images';

/** 앱 내부 문서 폴더 하위의 일기 이미지 전용 디렉터리 참조 반환 */
function getImageDirectory(): Directory {
  return new Directory(Paths.document, IMAGE_DIR_NAME);
}

/** URI 쿼리스트링을 제거한 뒤 확장자 추출 (추출 실패 시 기본값 'jpg') */
function getExtension(uri: string): string {
  const clean = uri.split('?')[0] ?? '';
  const match = clean.match(/\.([a-zA-Z0-9]+)$/);
  return match ? match[1].toLowerCase() : 'jpg';
}

/**
 * 선택한 이미지를 앱 내부 영구 문서 디렉터리(diary-images/)에 복사해 URI를 반환합니다.
 * 이미 영구 디렉터리 내부 파일이거나 웹 환경이면 원본 URI를 그대로 반환합니다.
 */
export async function saveDiaryImage(
  sourceUri: string,
  dateKey: string
): Promise<string> {
  if (!sourceUri) {
    return sourceUri;
  }

  // 웹 환경은 샌드박스 파일 시스템 복사가 불필요하므로 Data URI / Blob URL을 그대로 반환
  if (Platform.OS === 'web') {
    return sourceUri;
  }

  const imageDir = getImageDirectory();
  if (!imageDir.exists) {
    imageDir.create({ intermediates: true, idempotent: true });
  }

  // 이미 앱 영구 저장소 폴더에 있는 파일이면 재복사 생략
  if (sourceUri.startsWith(imageDir.uri)) {
    return sourceUri;
  }

  // 동일 날짜 수정 시에도 새 파일명으로 복사해 캐시 무효화 및 이전 파일 정리 안전성 확보
  const ext = getExtension(sourceUri);
  const fileName = `diary_${dateKey}_${Date.now()}.${ext}`;
  const destination = new File(imageDir, fileName);
  const sourceFile = new File(sourceUri);

  sourceFile.copy(destination);
  return destination.uri;
}

/**
 * 앱 내부 영구 디렉터리에 저장된 이미지를 안전하게 삭제합니다.
 */
export async function deleteDiaryImage(imageUri?: string): Promise<void> {
  if (!imageUri || Platform.OS === 'web') {
    return;
  }

  try {
    const imageDir = getImageDirectory();
    // 번들 에셋이나 외부 경로가 실수로 삭제되지 않도록 앱 내부 diary-images/ 하위 파일만 삭제 허용
    if (!imageUri.startsWith(imageDir.uri)) {
      return;
    }
    const targetFile = new File(imageUri);
    if (targetFile.exists) {
      targetFile.delete();
    }
  } catch {
    // 이미 삭제되었거나 접근 불가한 파일은 무시
  }
}
