이 프로젝트는 Expo/React Native 기반 모바일 애플리케이션입니다. 모바일 우선 패턴, 성능, 크로스 플랫폼 호환성을 최우선으로 고려하세요.

## Expo 변경 사항 주의 — 학습 데이터에 의존하지 마세요

Expo는 매 SDK 릴리스마다 호환성이 깨지는(breaking) 변경 사항을 포함합니다. 기억하고 있는 API의 이름이 바뀌었거나, 위치가 이동되었거나, 제거되었을 가능성이 높습니다. Expo, EAS 또는 React Native API를 다루는 코드를 작성하기 전에 반드시 다음 절차를 따르세요:

1. `package.json`에서 `expo` 패키지의 메이저 버전을 확인합니다.
2. 해당 버전에 맞는 공식 문서를 조회합니다: `https://docs.expo.dev/versions/v<major>.0.0/`
3. 그 외 내용은 `https://docs.expo.dev/llms.txt`(LLM의 흔한 오해를 바로잡는 전체 Expo 문서 인덱스)를 먼저 확인하고, 필요한 세부 페이지 링크를 따라가세요. 기억에만 의존해 답변하지 마세요.

## 주요 명령어

프로젝트에서 Bun(`bun.lock` 존재)을 사용하는 경우 `npx` 대신 `bunx`를 사용하세요.

```bash
npx expo install <package>  # npm/yarn/pnpm/bun add 대신 항상 사용 — SDK 호환 버전 자동 해결
npx expo start              # 개발 서버 실행
npx expo lint               # 린트 검사
npx tsc --noEmit            # 타입 체크
npx expo-doctor             # 의존성 및 설정 문제 진단
npx expo install --fix      # 호환되지 않는 패키지 버전 수정
```

모든 작업 완료를 선언하기 전에 반드시 린트(`expo lint`)와 타입 체크(`tsc --noEmit`)를 실행하세요.

## 내비게이션 및 라우팅

- 모든 화면 이동에는 **Expo Router**를 사용합니다. 라우트 파일은 `src/app/` 아래에 위치하며, 각 파일이 하나의 화면이 되고 `_layout.tsx` 파일이 내비게이터를 정의합니다. 라우트가 아닌 코드(컴포넌트, 훅, 유틸리티 등)는 `src/app/` 밖에 두세요.
- `Link`, `router`, `useLocalSearchParams`는 `expo-router`에서 import합니다.
- 공식 문서: https://docs.expo.dev/router/introduction.md

## EAS를 이용한 빌드 및 배포

로컬 Xcode나 Android Studio 없이 클라우드에서 앱을 빌드·서명·스토어 제출(`eas build`, `eas submit`)하고, OTA 업데이트(`eas update`)를 배포하려면 EAS를 사용하세요. Bun 프로젝트에서는 `bunx eas-cli <command>`, 그 외 프로젝트에서는 `npx eas-cli@latest <command>` 형태로 실행하며, 문서 예제의 단순 `eas` 명령어를 이 형태로 대체해 사용하세요.
공식 문서: https://docs.expo.dev/eas/index.md

## 핵심 규칙

- `ios/`와 `android/` 디렉터리가 존재하지 않는 것은 정상입니다(Continuous Native Generation 방식으로 자동 생성됨). 이 디렉터리를 수동으로 생성하거나 직접 편집하지 말고, 네이티브 동작 설정은 `app.json`과 config plugin을 통해 구성하세요.
- Expo Go에는 기본 번들 네이티브 모듈만 포함되어 있습니다. 네이티브 코드가 포함된 라이브러리를 추가한 후에는 개발 빌드(`npx expo run:ios|android` 로컬 실행 또는 `eas build --profile development`)가 필요합니다.
- 서드파티 라이브러리보다 Expo 공식 권장 모듈을 우선 사용하고, 의존성을 추가하기 전에 사용 가능한 스킬을 먼저 확인하세요. 공식 문서: https://docs.expo.dev/versions/latest/index.md
