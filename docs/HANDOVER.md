# 오늘사진일기 (pictureDiary) — 프로젝트 인수인계 및 진행 내역 지침서

이 문서는 **다른 PC 또는 새 세션에서 Git을 통해 프로젝트를 이어받아 개발을 계속할 수 있도록** 프로젝트 개요, 환경 설정, 기획·디자인 기준, 현재 진행 내역, 다음 작업 단계를 한국어로 정리한 지침서입니다.

---

## 1. 프로젝트 개요

- **앱 이름**: 오늘사진일기 (`pictureDiary`)
- **핵심 컨셉**: 어린 시절의 그림일기장, 크레파스, 200자 원고지의 아날로그 감성을 담은 모바일 사진 일기 앱 (하루 한 편 기록)
- **기획/디자인 원본**: Google Stitch 프로젝트 `오늘사진 그림일기 앱` (`projects/7680941773676222727`)
- **원격 저장소**: `https://github.com/poby26/pictureDiary.git` (기본 브랜치: `main`)

---

## 2. 기술 스택 및 아키텍처

| 구분 | 기술 / 라이브러리 | 비고 |
| --- | --- | --- |
| 프레임워크 | Expo SDK 58 (`expo` `~58.1.1`) | React `19.3.0`, React Native `0.88.1` |
| 라우팅 | Expo Router (`~58.0.34`) | 파일 기반 라우팅 (`src/app/`) |
| 언어 | TypeScript (`~6.0.3`) | Strict 타입 체크 (`npx tsc --noEmit`) |
| 상태 관리 | Zustand + AsyncStorage (`persist`) | 일기 CRUD 및 로컬 영속화 |
| 미디어/파일 | `expo-image-picker`, `expo-file-system` | 갤러리/카메라 사진 선택 및 앱 내부 영구 저장 |
| 그래픽/폰트 | `react-native-svg`, Google Fonts (`Jua`, `Noto Sans KR`, `JetBrains Mono`) | 앱 아이콘, `참! 잘했어요` 도장, 원고지 |

---

## 3. 다른 PC에서 시작하기 (환경 설정 및 실행)

1. **저장소 복제 및 최신화**
   ```bash
   git clone https://github.com/poby26/pictureDiary.git
   cd pictureDiary
   git pull origin main
   ```
2. **의존성 설치**
   ```bash
   npm install
   ```
   > **주의**: 새 Expo/RN 패키지를 추가할 때는 반드시 `npx expo install <패키지명>`을 사용합니다.
3. **개발 서버 실행**
   ```bash
   npx expo start
   ```
4. **코드 품질 검증 (작업 완료 전 필수)**
   ```bash
   npx expo lint
   npx tsc --noEmit
   ```

---

## 4. Google Stitch 연동 정보

- **프로젝트 ID**: `projects/7680941773676222727`
- **디자인 시스템**: `오늘사진일기 - Design System` (`assets/canvas_node_node_9576104120217159539`)
- **화면 목록 (총 5개)**:
  1. `앱 로딩` (`node_9189887364519406344`)
  2. `홈 - 달력` (`node_14065087477219426998`)
  3. `일기 작성` (`node_7446589040948483217`)
  4. `일기 목록` (`node_16449573965203404176`)
  5. `일기 보기` (`node_6068689963193990007`)

---

## 5. 디자인 시스템 핵심 규칙

- **컬러 팔레트**:
  - 바탕(`surface`): `#F4ECD8`, 카드(`surface-container-lowest`): `#FFFFFF`, 입력 영역(`surface-container-low`): `#F4FAFF`, 컨테이너(`surface-container`): `#FFF0F5`
  - 메인: 크레파스 하늘색(`#8AD0F1`), 크레파스 분홍색(`#FFB1C7`)
  - 서브: 파란색(`#6EA8FE`), 연두색(`#9CE59C`), 주황색(`#FFB570`), 도장/에러(`#BA1A1A`)
  - 입체감: 흐릿한 그림자 대신 선명한 1~2px 테두리(`#191C1E`, `#BFC8CD`) 사용
- **타이포그래피**:
  - 타이틀/날짜/제목: `Jua`
  - 본문/원고지/라벨: `Noto Sans KR`
  - 달력 숫자/글자 수 카운터(`0 / 200자`): `JetBrains Mono`

---

## 6. 진행 내역 및 향후 개발 단계

## 주요 문서 및 진행 내역

### 완료된 작업
- [x] **사전 환경 1단계**: Expo SDK 58 (TypeScript 템플릿) 프로젝트 초기화 및 `package.json` / `app.json` 메타데이터(`pictureDiary`) 정리
- [x] **사전 환경 2단계**: Git 원격 저장소(`origin`) 연결 확인
- [x] **사전 환경 3단계**: Google Stitch MCP 연결 상태 및 프로젝트/디자인 시스템 조회 확인
- [x] **문서화**: 프로젝트 인수인계 및 진행 내역 지침서([docs/HANDOVER.md](docs/HANDOVER.md)) 작성
- [x] **Phase 1**: Stitch 5개 화면 HTML 상세 추출(`docs/stitch/`) 및 기획·화면 명세서([docs/SPEC.md](docs/SPEC.md)) 작성
- [x] **Phase 2**: 디자인 시스템 토큰([src/constants/theme.ts](src/constants/theme.ts)), Google Fonts, 필수 Expo 패키지(`zustand`, `async-storage`, `expo-image-picker`, `expo-file-system`, `react-native-svg` 등) 설치 및 [app.json](app.json) 설정
- [x] **Phase 3**: 데이터 모델([src/types/diary.ts](src/types/diary.ts)), 날짜/달력 유틸([src/utils/date.ts](src/utils/date.ts)), 로컬 이미지 저장([src/utils/imageStorage.ts](src/utils/imageStorage.ts)), Zustand 스토어([src/store/useDiaryStore.ts](src/store/useDiaryStore.ts)) 구현
- [x] **Phase 4**: 공통 UI 컴포넌트 구현([AppIcon](src/components/diary/AppIcon.tsx), [GoodJobStamp](src/components/diary/GoodJobStamp.tsx), [WeatherChips](src/components/diary/WeatherChips.tsx), [ManuscriptGrid](src/components/diary/ManuscriptGrid.tsx), [DiaryButton](src/components/diary/DiaryButton.tsx), [DiaryHeader](src/components/diary/DiaryHeader.tsx))
- [x] **Phase 5**: 5개 화면 및 Expo Router 네비게이션 구현([_layout.tsx](src/app/_layout.tsx), [index.tsx](src/app/index.tsx), [write.tsx](src/app/write.tsx), [list.tsx](src/app/list.tsx), [diary/[id].tsx](src/app/diary/%5Bid%5D.tsx))
- [x] **Phase 6**: `npx expo lint` 및 `npx tsc --noEmit` 검증 통과 (Git 커밋·푸시는 사용자 요청으로 보류)

---

## 7. 작업 인수인계 규칙 (에이전트/개발자 공통)

1. **한국어 우선**: 프로젝트 내부의 모든 문서 파일은 한국어를 기본으로 작성 및 갱신합니다.
2. **단계별 진행 및 문서 갱신**: 각 Phase가 완료될 때마다 본 문서의 체크리스트와 변경 내역을 최신화한 뒤 Git에 커밋합니다.
3. **Expo 규칙 준수**: 패키지 설치는 `npx expo install`을 사용하고, 네이티브 폴더(`ios/`, `android/`)는 수동 생성하지 않습니다.
