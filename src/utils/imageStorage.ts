import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

const IMAGE_DIR_NAME = 'diary-images';

function getImageDirectory(): Directory {
  return new Directory(Paths.document, IMAGE_DIR_NAME);
}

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
