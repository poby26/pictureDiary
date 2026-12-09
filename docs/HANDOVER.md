# 📋 [오늘사진일기] 프로젝트 인수인계 및 진행 내역 지침서 (HANDOVER.md)

> **문서 버전**: v1.2.1  
> **최종 갱신일**: 2026년 12월 9일  
> **프로젝트 경로**: `<workspace>/pictureDiary` (예: `d:\workspace\pictureDiary`, `c:\dev\workspace\pictureDiary` 등 PC별 클론 경로)  
> **Git 원격 저장소**: `https://github.com/poby26/pictureDiary.git` (기본 브랜치: `main`, 로그인 계정: `poby26`)  
> **문서 목적**: 사무실, 자택 등 서로 다른 PC의 **Antigravity 에이전트**가 프로젝트 컨텍스트를 즉시 100% 복원하여 끊김 없이 작업을 이어가도록 안내하며, **사용자**가 프로젝트 진행 현황과 아키텍처를 한눈에 확인할 수 있도록 지원합니다.

---

## 📌 1. 프로젝트 개요 (Project Overview)

- **앱 명칭**: **오늘사진일기** (`pictureDiary`)
- **서비스 성격**: 어린 시절의 그림일기장과 크레파스, 200자 원고지의 아날로그 감성을 담아 하루 1편의 사진과 200자 이내의 일기를 기록·조회·관리하는 React Native(Expo) 모바일 앱 (Android / iOS / Web 크로스 플랫폼 지원)
- **기술 스택**:
  - **Core**: Expo SDK 58 (`~58.1.1`), React 19.3.0, React Native 0.88.1, TypeScript `~6.0.3`
  - **Navigation**: Expo Router (`~58.0.34`, 파일 기반 라우팅 `src/app/`)
  - **State & Storage**: Zustand (`^5.1.0`) + `@react-native-async-storage/async-storage` (`2.2.0`)
  - **Media & File System**: `expo-image-picker` (`~58.0.10`), `expo-file-system` (`~58.0.16`), `expo-image` (`~58.0.19`)
  - **Typography & Graphics**: `react-native-svg` (`15.16.0`), `@expo/vector-icons`, `@expo-google-fonts/jua`, `@expo-google-fonts/noto-sans-kr`, `@expo-google-fonts/jetbrains-mono`
  - **Web Support**: `react-native-web` (`~0.21.4`), `react-dom` (`19.3.0`)
- **개발 디렉터리 구조**:
  ```text
  pictureDiary/
  ├── AGENTS.md                            # Expo/React Native 에이전트 규칙
  ├── README.md                            # 프로젝트 소개 및 실행/검증 가이드 (한국어)
  ├── app.json                             # Expo 앱 설정 (오늘사진일기, 라이트 모드, 이미지 피커 권한, 아이콘/스플래시)
  ├── metro.config.js                      # Metro 설정 (웹 환경 zustand CJS 해석)
  ├── package.json                         # 의존성 및 실행 스크립트 (main: expo-router/entry)
  ├── assets/images/                       # 공식 앱 아이콘(pictureDiary_Icon.jpg 기반 PNG 5종)
  │   └── mocks/                           # 기능 테스트용 초기 목업 실사 사진 5종 (mock_*.jpg)
  ├── docs/
  │   ├── HANDOVER.md                      # [본 문서] 프로젝트 인수인계 및 진행 내역 지침서
  │   ├── SPEC.md                          # 기획 및 5개 화면 상세 명세서
  │   └── stitch/                          # Google Stitch 원본 HTML 추출본 (01~05)
  └── src/
      ├── app/                             # Expo Router 화면 라우트
      │   ├── _layout.tsx                  # 루트 레이아웃 (Google Fonts 로드, Hydration 대기 로딩 화면, Stack)
      │   ├── index.tsx                    # 홈 - 달력 화면 (오늘 상태 카드, 월간 달력 & 소형 도장)
      │   ├── write.tsx                    # 일기 작성 / 고쳐 쓰기 화면
      │   ├── list.tsx                     # 일기 목록 화면 (총 편수, 월별 그룹핑)
      │   └── diary/
      │       └── [id].tsx                 # 일기 보기 화면 (상세 조회, 대형 도장, 수정/삭제)
      ├── components/
      │   └── diary/                       # 오늘사진일기 전용 공통 UI 컴포넌트
      │       ├── AppIcon.tsx              # 폴라로이드 + 연필 SVG 앱 아이콘 (bar 40×40 / large 96×96)
      │       ├── GoodJobStamp.tsx         # "참! 잘했어요" 도장 SVG (compact / large)
      │       ├── DiaryButton.tsx          # 네오 레트로 2px 테두리 버튼 (primary/secondary/danger)
      │       ├── DiaryHeader.tsx          # 공통 상단 헤더 (뒤로가기, 중앙/좌측 타이틀, 우측 액션)
      │       ├── WeatherChips.tsx         # 날씨 5종 칩 + 기타 직접 입력(최대 10자)
      │       └── ManuscriptGrid.tsx       # 200자 원고지 그리드 (작성 시 입력창 분리·동기화 / 보기 시 도장 오버레이)
      ├── constants/
      │   └── theme.ts                     # Stitch 디자인 시스템 토큰 (컬러, 폰트, 간격, 라운드)
      ├── mocks/
      │   └── diaryMocks.ts                # 기능 테스트용 초기 그림일기 목업 5건 및 에셋 URI 변환
      ├── store/
      │   └── useDiaryStore.ts             # Zustand + AsyncStorage 영속화 스토어
      ├── types/
      │   └── diary.ts                     # 도메인 모델 (WeatherType, DiaryEntry, DiaryInput)
      └── utils/
          ├── alert.ts                     # 모바일(Alert.alert) / 웹(window.alert) 공용 알림 유틸
          ├── date.ts                      # 로컬 날짜 키(YYYY-MM-DD), 한국어 포맷, 월간 달력 생성 유틸
          └── imageStorage.ts              # expo-file-system 기반 사진 앱 내부 영구 저장/삭제 유틸
  ```

---

## 🎨 1-1. 화면 기획 및 UI 생성 파이프라인 (Google Stitch & MCP Workflow)

본 프로젝트는 기획부터 컴포넌트 설계, 화면 구현까지 **Google Stitch**와 **MCP(Model Context Protocol)** 연동을 기반으로 구축되었습니다.

- **Stitch 프로젝트**: `오늘사진일기 앱` (`projects/7680941773676222727`)
- **디자인 시스템**: `오늘사진일기 - Design System` (`assets/canvas_node_node_9576104120217159539`)
  - **디자인 스타일**: *Neo-Retro Grid + Compact Pocket Diary* (라이트 모드 고정, 흐릿한 그림자 대신 선명한 1~2px 테두리와 표면 색조 대비 사용)
  - **핵심 컬러**: 바탕 `#F4ECD8` (스케치북 아이보리), 카드 `#FFFFFF`, 입력 영역 `#F4FAFF`, 메인 `#8AD0F1` (크레파스 하늘색) / `#FFB1C7` (크레파스 분홍색), 도장/에러 `#BA1A1A`, 테두리 `#191C1E`
  - **타이포그래피**: `Jua` (앱 타이틀·날짜·일기 제목), `Noto Sans KR` (본문·원고지·라벨), `JetBrains Mono` (달력 숫자·글자 수 카운터)
- **Stitch 화면 ↔ 앱 라우트 매핑 (총 5개 화면)**:

| Stitch 화면명 | Screen ID | 원본 HTML | 앱 라우트 파일 | 주요 역할 |
| :--- | :--- | :--- | :--- | :--- |
| `앱 로딩` | `node_9189887364519406344` | `docs/stitch/01_loading.html` | [`src/app/_layout.tsx`](src/app/_layout.tsx) | 폰트 로드 및 스토어 복원 대기 화면 |
| `홈 - 달력` | `node_14065087477219426998` | `docs/stitch/02_home_calendar.html` | [`src/app/index.tsx`](src/app/index.tsx) | 오늘 일기 상태 카드, 월간 달력 및 도장 표시 |
| `일기 작성` | `node_7446589040948483217` | `docs/stitch/03_write_diary.html` | [`src/app/write.tsx`](src/app/write.tsx) | 일기 작성 및 고쳐 쓰기(사진 촬영/앨범, 200자 원고지) |
| `일기 목록` | `node_16449573965203404176` | `docs/stitch/04_diary_list.html` | [`src/app/list.tsx`](src/app/list.tsx) | 월별 일기 목록 조회 및 빈 상태 안내 |
| `일기 보기` | `node_6068689963193990007` | `docs/stitch/05_view_diary.html` | [`src/app/diary/[id].tsx`](src/app/diary/%5Bid%5D.tsx) | 일기 상세 조회, 대형 도장, 수정/삭제 |

- **향후 신규 화면 추가 및 디자인 수정 시 표준 워크플로우**:
  1. Google Stitch에서 화면/컴포넌트 기획 및 디자인 스펙 확인 (MCP `get_screen`, `download_file` 활용) 또는 `docs/stitch/` HTML 참조
  2. [`src/constants/theme.ts`](src/constants/theme.ts) 토큰과 [`src/components/diary/`](src/components/diary) 공통 컴포넌트를 우선 재사용하여 구현
  3. `npx expo lint` 및 `npx tsc --noEmit` 검증 후 [`docs/HANDOVER.md`](docs/HANDOVER.md) 갱신

---

## 🚨 2. 에이전트 핵심 행동 수칙 (Agent Core Rules)

다른 PC의 Antigravity 에이전트는 작업을 시작할 때 **다음 규칙을 반드시 준수**해야 합니다:

1. **사전 계획 제시 및 사용자 승인 필수 (Work Protocol & Planning)**
   - 실제 파일 수정이나 코드 변경에 착수하기 전에, **어떻게 작업을 진행할 것인지에 대한 구체적인 계획을 먼저 한국어로 제시**하고 사용자의 확인 및 승인을 받은 뒤에 진행합니다.
2. **기본 언어는 한국어 유지 (Language & Communication)**
   - 모든 대화, 설명, 코드 주석, 프로젝트 내부 문서는 **한국어(Korean)**를 기본으로 유지합니다.
3. **Expo 공식 권장 방식 준수**
   - 패키지 추가 시 반드시 `npx expo install <package>`를 사용하며, `ios/`·`android/` 폴더를 수동 생성하지 않습니다.
4. **작업 완료 전 린트 및 타입 검증 필수**
   - 코드 변경 후에는 반드시 `npx expo lint` 및 `npx tsc --noEmit`을 수행해 오류가 0건임을 확인합니다.

---

## ⚙️ 3. 핵심 아키텍처 및 기술 규격 (Architecture & Decisions)

| 영역 | 구현 방식 및 설계 의도 | 관련 파일 |
| :--- | :--- | :--- |
| **하루 1편 날짜 키 설계** | `YYYY-MM-DD` 로컬 날짜 문자열을 고유 ID로 사용하여 하루에 1편 작성·덮어쓰기 규칙을 단순하고 명확하게 보장 | [`date.ts`](src/utils/date.ts), [`useDiaryStore.ts`](src/store/useDiaryStore.ts) |
| **로컬 저장소 영속화** | `Zustand` + `persist` + `AsyncStorage` (`picture-diary-storage-v1`) 조합으로 오프라인 영구 저장 및 `hasHydrated` 상태 제어 | [`useDiaryStore.ts`](src/store/useDiaryStore.ts) |
| **사진 영구 보관 및 정리** | 네이티브 환경에서 `expo-file-system` (`Paths.document/diary-images/`)로 이미지 복사 보관, 교체·삭제 시 이전 파일 자동 정리 (웹은 원본 URI 유지) | [`imageStorage.ts`](src/utils/imageStorage.ts) |
| **분리형 200자 원고지** | Stitch 명세에 맞춰 상단 `TextInput` 입력창과 하단 10열×20행 원고지 격자를 분리 배치하고 실시간 동기화 (`editable=false` 시 도장 오버레이 지원) | [`ManuscriptGrid.tsx`](src/components/diary/ManuscriptGrid.tsx) |
| **모바일 / 웹 Alert 호환** | `react-native-web`에서 `Alert.alert`가 미동작하는 문제를 해결하기 위해 `Platform.OS === 'web'`일 때 `window.alert`로 분기 | [`alert.ts`](src/utils/alert.ts) |

---

## 🏆 4. 현재까지 완료된 작업 상세 내역 (Completed Progress)

### ✅ [사전 환경 설정] Expo SDK 58 초기화 · Git & Stitch MCP 연결 확인 완료
- Expo SDK 58 (TypeScript 템플릿)으로 `d:\workspace\pictureDiary` 프로젝트를 초기화하고 `package.json`/`app.json` 메타데이터를 정리했습니다.
- Git 원격 저장소(`origin`: `https://github.com/poby26/pictureDiary.git`) 및 Google Stitch MCP(`오늘사진일기 앱`) 연결 상태를 검증했습니다.

### ✅ [Phase 1] Stitch 5개 화면 HTML 추출 및 기획 명세화 완료
- `docs/stitch/`에 5개 화면 원본 HTML(`01_loading.html` ~ `05_view_diary.html`)을 저장했습니다.
- [`docs/SPEC.md`](docs/SPEC.md)에 핵심 비즈니스 규칙, 화면별 UI 명세, `DiaryEntry` 데이터 모델을 정리했습니다.

### ✅ [Phase 2] 디자인 시스템 토큰, 폰트 및 필수 Expo 패키지 설치 완료
- `zustand`, `@react-native-async-storage/async-storage`, `expo-image-picker`, `expo-file-system`, `react-native-svg`, `@expo/vector-icons`, `@expo-google-fonts/jua`, `@expo-google-fonts/noto-sans-kr`, `@expo-google-fonts/jetbrains-mono`를 설치했습니다.
- [`app.json`](app.json)에 앱명(`오늘사진일기`), 라이트 모드, 스플래시 배경색(`#F4ECD8`), 카메라/앨범 한국어 권한 문구를 설정하고 [`src/constants/theme.ts`](src/constants/theme.ts)에 디자인 토큰을 구축했습니다.

### ✅ [Phase 3] 데이터 모델, 유틸리티 및 Zustand 스토어 구현 완료
- [`src/types/diary.ts`](src/types/diary.ts), [`src/utils/date.ts`](src/utils/date.ts), [`src/utils/imageStorage.ts`](src/utils/imageStorage.ts), [`src/store/useDiaryStore.ts`](src/store/useDiaryStore.ts)를 구현했습니다.

### ✅ [Phase 4] 공통 UI 컴포넌트 6종 구현 완료
- [`AppIcon.tsx`](src/components/diary/AppIcon.tsx), [`GoodJobStamp.tsx`](src/components/diary/GoodJobStamp.tsx), [`DiaryButton.tsx`](src/components/diary/DiaryButton.tsx), [`DiaryHeader.tsx`](src/components/diary/DiaryHeader.tsx), [`WeatherChips.tsx`](src/components/diary/WeatherChips.tsx), [`ManuscriptGrid.tsx`](src/components/diary/ManuscriptGrid.tsx)를 구현했습니다.

### ✅ [Phase 5 ~ 6] 5개 화면 구현, 템플릿 정리 및 린트·타입체크 검증 완료
- [`_layout.tsx`](src/app/_layout.tsx), [`index.tsx`](src/app/index.tsx), [`write.tsx`](src/app/write.tsx), [`list.tsx`](src/app/list.tsx), [`diary/[id].tsx`](src/app/diary/%5Bid%5D.tsx) 5개 화면을 구현하고 기존 Expo 기본 템플릿 미사용 파일을 정리했습니다.
- `npx expo lint` (ESLint 설정 포함) 및 `npx tsc --noEmit` 0 오류 통과를 확인했습니다.

### ✅ [후속 개선 1] 일기 작성 화면 Stitch 기획 정합성 보완 완료
- [`write.tsx`](src/app/write.tsx)의 날짜 표시 영역을 박스/자물쇠 형태에서 **인라인 달력 아이콘 + `Jua` 날짜 + 하단 구분선**으로 변경하고, 헤더 중앙 정렬·사진 빈 영역 점선 테두리·제목 2px 테두리를 맞췄습니다.
- [`ManuscriptGrid.tsx`](src/components/diary/ManuscriptGrid.tsx) 작성 모드에서 **라벨/카운터 → 분리된 `TextInput` 입력창 → 하단 200칸 원고지 표시 영역**이 분리되어 실시간 동기화되도록 개편했습니다.

### ✅ [후속 개선 2] 전체 소스 파일(16개) 한국어 상세 주석 작성 완료
- `src/` 하위 16개 파일 전체에 파일 상단 `@file`/`@description`, Props/타입/함수 JSDoc 및 핵심 로직 인라인 주석을 한국어로 작성했습니다.

### ✅ [후속 개선 3] 웹 브라우저 '일기 제출' 알림 미동작 수정 완료
- [`src/utils/alert.ts`](src/utils/alert.ts) (`showAlert`)를 추가해 웹 환경에서도 `window.alert`로 유효성 검증 및 저장 오류 알림이 정상 표시되도록 수정했습니다.
- [`write.tsx`](src/app/write.tsx)에 인라인 오류 안내 배너(`errorBanner`)를 추가하고 `npx expo lint` 및 `npx tsc --noEmit` 0 오류 통과를 확인했습니다.

### ✅ [후속 개선 4] 웹 번들(`fetchThenEvalJs.js`) 및 SVG(`WebShape.js`) 오류 해결 완료
- [`metro.config.js`](metro.config.js)를 생성해 웹 번들 시 `zustand` v5 ESM(`.mjs`)의 `import.meta.env` 구문 대신 CommonJS(`require`/`default`) 엔트리를 사용하도록 설정해 `fetchThenEvalJs.js:20` 오류를 해결했습니다.
- [`app.json`](app.json)의 `"web.output"`을 `"server"`에서 `"single"`(SPA 모드)로 변경하고, `npx expo export --platform web` 정상 빌드(`import.meta hits: 0`)를 확인했습니다.
- `react-native-svg` 웹 렌더링 중 `origin` 속성이 `transform-origin`으로 변환되던 DOM 경고를 제거했습니다.

### ✅ [후속 개선 5] 공식 앱 아이콘 · 스플래시 · 파비콘 및 UI 아이콘 교체 완료
- [`assets/images/pictureDiary_Icon.jpg`](assets/images/pictureDiary_Icon.jpg)를 원본으로 `icon.png`, `splash-icon.png`, `android-icon-foreground.png`, `android-icon-background.png`, `favicon.png` 5종 PNG 에셋을 생성해 [`app.json`](app.json)에 반영했습니다.
- [`AppIcon.tsx`](src/components/diary/AppIcon.tsx)가 기존 SVG 대신 공식 이미지(`pictureDiary_Icon.jpg`)를 `expo-image`로 렌더링하도록 교체했습니다. (`npx expo lint`, `npx tsc --noEmit` 0 오류 통과)

### ✅ [후속 개선 6] 초기 테스트 목업 데이터 5건 구축 및 홈·일기 보기 UI/UX 개선 완료
- **목업 데이터 및 실사 사진 5종 구축**:
  - [`assets/images/mocks/`](assets/images/mocks)에 일기 주제별 실사 사진 5종(`mock_snow.jpg`, `mock_bungeoppang.jpg`, `mock_rain.jpg`, `mock_park.jpg`, `mock_maple.jpg`)을 생성하고 [`src/mocks/diaryMocks.ts`](src/mocks/diaryMocks.ts)에서 `expo-asset`으로 URI 연결했습니다.
  - 12월(4편)·11월(1편) 및 날씨 5종(`sunny`, `cloudy`, `rain`, `snow`, `other`)을 모두 포함했으며, `2026-12-08`·`2026-12-01` 2건은 200자 원고지 꽉 채움 테스트용으로 정확히 200자 본문으로 작성했습니다.
  - [`useDiaryStore.ts`](src/store/useDiaryStore.ts)에 `hasSeededMocks` / `mockSeedVersion = 3` 기반 1회 자동 시드 및 자동 갱신 로직을 연동했습니다.
- **홈 · 일기 보기 UI/UX 세부 개선**:
  - [`GoodJobStamp.tsx`](src/components/diary/GoodJobStamp.tsx): 일기 보기 화면 대형 도장(`variant="large"`) 투명도를 `0.5`(50%)로 조정해 아래 원고지 글자가 비치도록 개선했습니다.
  - [`diary/[id].tsx`](src/app/diary/%5Bid%5D.tsx): 날짜 표시를 [`write.tsx`](src/app/write.tsx)와 동일한 인라인 달력 아이콘 + `Jua` 날짜 + 하단 구분선 스타일로 통일하고, 우측 날씨 뱃지는 유지했습니다.
  - [`index.tsx`](src/app/index.tsx): 오늘 작성한 일기가 있는 경우 상단 `일기 쓰기` CTA 카드를 숨기고, 오늘 상태 카드 하단에 일기 목록과 동일한 썸네일 사진·제목·날씨 뱃지 요약(탭 시 상세 보기 이동)을 표시하도록 변경했습니다.
  - 전체 작업 후 `npx tsc --noEmit` 및 `npx expo lint` 0 오류 통과를 확인했습니다.

### ✅ [후속 개선 7] 프로젝트 문서·스크립트 한국어화 및 소스 처리 주석 상세 보강 완료
- [`AGENTS.md`](AGENTS.md) 안내 문서 전체 및 [`scripts/reset-project.js`](scripts/reset-project.js)의 영문 주석(상단 JSDoc 및 인라인 주석 8곳)을 한국어로 변경했습니다.
- `src/` 하위 화면 5종(`index.tsx`, `write.tsx`, `list.tsx`, `diary/[id].tsx`, `_layout.tsx`), 공통 컴포넌트 6종(`AppIcon`, `DiaryButton`, `DiaryHeader`, `GoodJobStamp`, `ManuscriptGrid`, `WeatherChips`), 스토어(`useDiaryStore.ts`)·유틸(`date.ts`, `imageStorage.ts`) 전반에 상태·이벤트·조건 분기·저장 흐름을 설명하는 상세 한국어 주석을 보강했습니다.
- `npx tsc --noEmit` 및 `npx expo lint` 0 오류 통과를 확인했습니다.

---

## 🚀 5. 앞으로 남은 작업 로드맵 (Upcoming Roadmap)

사용자와 합의된 다음 우선순위 작업입니다. **에이전트는 작업 착수 전 반드시 사전 계획을 제시하고 승인을 받은 뒤 진행**해야 합니다.

### 🎯 [1순위] 웹 및 모바일 실화면 UI/UX 점검 (진행 중)
- [x] 홈 화면 오늘 상태 카드, 일기 보기 날짜 스타일·도장 투명도(50%) 보완 및 테스트용 실사 목업 5건 구축
- [ ] `npm run web` (390px 모바일 뷰) 및 모바일(Expo Go / 실기기)에서 5개 화면 전체 흐름(작성 → 보기 → 수정 → 목록 → 삭제) 최종 점검
- [ ] 웹 환경에서 `localStorage` 용량 제한 대비 이미지 리사이즈/압축 필요 여부 확인

### 🎯 [2순위] 공식 앱 아이콘 · 스플래시 이미지 및 EAS 빌드 준비
- [x] `assets/images/` 내 공식 앱 아이콘(`icon.png`, `android-icon-*`), `splash-icon.png`, `favicon.png` 커스터마이징 및 [`app.json`](app.json) / [`AppIcon.tsx`](src/components/diary/AppIcon.tsx) 반영
- 추후 실기기 배포 테스트 시 `eas.json` 구성 및 EAS Build(`npx eas-cli@latest build`) 진행

### 🎯 [3순위] Git 초기 커밋 및 원격 저장소 동기화
- 현재 로컬 작업 내역을 검토 후 `main` 브랜치에 초기 커밋 및 푸시 진행

---

## 🛠️ 6. 개발 환경 구동 및 빌드 검증 가이드

### 1) 다른 PC에서 초기 세팅
```bash
git clone https://github.com/poby26/pictureDiary.git
cd pictureDiary
npm ci
```
> **주의**: 최초 세팅이나 `package-lock.json` 동기화 시에는 `npm install` 대신 **`npm ci`** 사용을 권장합니다.

### 2) 개발 서버 실행
```bash
# Expo 개발 서버 실행 (Expo Go QR 스캔 또는 플랫폼 선택)
npm start

# 웹 브라우저에서 바로 확인 (개발자 도구 F12 → 390px 모바일 뷰 권장)
npm run web

# Android / iOS 실행
npm run android
npm run ios
```

### 3) 린트 및 타입 체크 검증
```bash
npx expo lint
npx tsc --noEmit
```

### 4) 다중 PC(사무실·집·노트북) 양방향 Git 동기화 흐름

#### ① 작업 시작 전 (다른 PC의 최신 작업 이어받기)
```bash
git status
git pull origin main
# package-lock.json이 변경된 경우에만 아래 실행
npm ci
```
- `pull` 직후 반드시 `docs/HANDOVER.md`의 **최근 완료 내역**과 **남은 작업 로드맵**을 확인해 이전 PC에서 어디까지 진행했는지 파악합니다.

#### ② 작업 마무리 후 (다른 PC로 작업 상태 넘기기)
```bash
# 1. 린트 및 타입 체크 검증
npx expo lint
npx tsc --noEmit

# 2. docs/HANDOVER.md에 이번 세션 작업 내역 및 다음 할 일 업데이트 후 커밋·푸시
git status
git add -A
git commit -m "feat: [작업 요약 내용 기술]"
git push origin main
```
- **GitHub `403 Permission denied` 발생 시**: PC에 다른 GitHub 계정이 캐시된 경우이므로 `cmdkey /delete:git:https://github.com` 실행 후 `git push origin main`으로 **`poby26`** 계정에 다시 로그인합니다.

---

## 💡 7. 다른 PC의 안티그래비티 에이전트 작업 시작 프롬프트 예시

새로운 PC에서 작업을 이어갈 때, 아래와 같이 에이전트에게 요청하면 맥락을 즉시 복원해 작업을 이어갈 수 있습니다:

> *"저장소의 `docs/HANDOVER.md`와 `AGENTS.md`를 먼저 읽고 현재 프로젝트 구조와 진행 내역을 파악한 뒤, 다음 작업(예: 홈·일기 보기 화면 UI 점검 / Git 커밋 및 푸시 / EAS 빌드 설정)에 대한 구체적인 작업 계획을 한국어로 제시해줘."*
