/**
 * @file metro.config.js
 * @description
 * Expo Metro 번들러 설정 파일입니다.
 * 웹 환경(`npm run web`)에서 `zustand` v5의 ESM(`.mjs`) 파일에 포함된 `import.meta.env` 구문이
 * Expo `fetchThenEvalJs.js`의 `eval(body)` 실행 시 SyntaxError를 유발하는 문제를 방지하기 위해,
 * `zustand` 패키지 계열은 CommonJS(`require`/`default`) 엔트리를 우선 사용하도록 해석합니다.
 */

const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const defaultResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'zustand' || moduleName.startsWith('zustand/')) {
    const cjsContext = {
      ...context,
      unstable_conditionNames: ['require', 'react-native', 'default'],
    };

    if (defaultResolveRequest) {
      return defaultResolveRequest(cjsContext, moduleName, platform);
    }
    return cjsContext.resolveRequest(cjsContext, moduleName, platform);
  }

  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
