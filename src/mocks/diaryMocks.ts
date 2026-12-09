/**
 * @file diaryMocks.ts
 * @description
 * 기능 테스트를 위해 앱 최초 실행 시(로컬 저장소가 비어 있을 때) 1회 자동 주입되는
 * 초기 그림일기 목업 데이터 5건을 정의합니다.
 * - 2026년 12월(4편) + 2026년 11월(1편) 구성으로 달력 월 이동 및 월별 목록 그룹핑 테스트 가능
 * - 날씨 5종(sunny, cloudy, rain, snow, other) 전체 포함
 * - 오늘(2026-12-09)은 비워 두어 홈 화면의 새 일기 작성 흐름도 바로 테스트 가능
 * - `assets/images/mocks/`의 실제 사진 에셋을 `expo-asset`으로 URI 변환해 연결
 */

import { Asset } from 'expo-asset';

import { DiaryEntry } from '@/types/diary';

/** 목업 데이터 스키마/에셋 버전 (이전 목업 자동 마이그레이션용) */
export const MOCK_SEED_VERSION = 3;

/**
 * 로컬 번들 사진 에셋(`require(...)`)을 `expo-image`가 웹·모바일에서
 * 동일하게 렌더링할 수 있는 URI 문자열로 변환합니다.
 */
function resolveMockPhotoUri(assetModule: number): string {
  return Asset.fromModule(assetModule).uri;
}

/** 기능 테스트용 초기 목업 그림일기 5건 (날짜 키 맵) */
export const INITIAL_MOCK_ENTRIES: Record<string, DiaryEntry> = {
  '2026-12-08': {
    id: '2026-12-08',
    date: '2026-12-08',
    weather: 'snow',
    imageUri: resolveMockPhotoUri(
      require('../../assets/images/mocks/mock_snow.jpg')
    ),
    title: '첫눈이 펑펑 내린 날',
    content:
      '아침에 일어나 창문을 열자 밤사이 내린 첫눈으로 온 세상이 하얗게 변해 있었다. 두꺼운 패딩과 털장갑을 챙겨 입고 마당으로 나가 동생과 함께 눈을 뭉쳐 작은 눈사람을 만들었다. 조약돌로 두 눈을 붙이고 나뭇가지로 웃는 입과 양팔도 만들어 주었다. 빨간 털모자까지 씌워 주니 장독대 옆 마당이 한결 포근해 보였다. 손끝은 시렸지만 마음만은 참 따뜻한 하루였다.',
    createdAt: '2026-12-08T09:30:00.000Z',
    updatedAt: '2026-12-08T09:30:00.000Z',
  },
  '2026-12-06': {
    id: '2026-12-06',
    date: '2026-12-06',
    weather: 'cloudy',
    imageUri: resolveMockPhotoUri(
      require('../../assets/images/mocks/mock_bungeoppang.jpg')
    ),
    title: '따끈따끈한 붕어빵 간식',
    content:
      '구름이 잔뜩 낀 오후에 집 앞 포장마차에서 팥 붕어빵 세 마리를 샀다. 종이봉투가 손난로처럼 따뜻했다. 호호 불어가며 한 입 베어 무니 달콤한 팥소가 가득해서 기분이 좋아졌다.',
    createdAt: '2026-12-06T11:20:00.000Z',
    updatedAt: '2026-12-06T11:20:00.000Z',
  },
  '2026-12-03': {
    id: '2026-12-03',
    date: '2026-12-03',
    weather: 'rain',
    imageUri: resolveMockPhotoUri(
      require('../../assets/images/mocks/mock_rain.jpg')
    ),
    title: '분홍 우산 쓰고 산책하기',
    content:
      '비가 토독토독 내리는 저녁에 분홍 우산을 쓰고 동네를 한 바퀴 돌았다. 빗방울이 우산 위로 떨어지는 소리가 음악처럼 들렸다. 물웅덩이에 비친 가로등 불빛도 반짝반짝 예뻤다.',
    createdAt: '2026-12-03T13:10:00.000Z',
    updatedAt: '2026-12-03T13:10:00.000Z',
  },
  '2026-12-01': {
    id: '2026-12-01',
    date: '2026-12-01',
    weather: 'sunny',
    imageUri: resolveMockPhotoUri(
      require('../../assets/images/mocks/mock_park.jpg')
    ),
    title: '12월 첫날 공원 나들이',
    content:
      '달력을 한 장 넘겨 12월 첫날을 맞았다. 겨울 바람이 불었지만 낮에는 햇살이 포근해서 점심을 먹고 집 근처 공원으로 산책을 다녀왔다. 잎이 떨어진 나무 사이로 맑은 햇빛이 길게 내려앉아 걷기만 해도 기분이 상쾌했다. 나무 벤치에 앉아 따뜻한 유자차를 마시며 가져온 책을 천천히 읽었다. 올해 마지막 달도 오늘처럼 차분하고 소소한 행복으로 가득 채우고 싶다.',
    createdAt: '2026-12-01T07:45:00.000Z',
    updatedAt: '2026-12-01T07:45:00.000Z',
  },
  '2026-11-28': {
    id: '2026-11-28',
    date: '2026-11-28',
    weather: 'other',
    weatherCustom: '선선함',
    imageUri: resolveMockPhotoUri(
      require('../../assets/images/mocks/mock_maple.jpg')
    ),
    title: '길 위에서 주운 빨간 단풍잎',
    content:
      '바람이 선선하게 부는 토요일 오후에 산책길에서 아주 예쁜 단풍잎을 주웠다. 책갈피로 쓰려고 두꺼운 공책 사이에 조심조심 끼워 두었다. 가을의 마지막 선물을 받은 기분이다.',
    createdAt: '2026-11-28T08:15:00.000Z',
    updatedAt: '2026-11-28T08:15:00.000Z',
  },
};
