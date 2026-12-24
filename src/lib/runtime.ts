// DroidCloud is a lightweight launcher for the hosted Shiraz browser APK runner.
// The actual APK execution takes place in the user's browser on the Shiraz origin.
export const RUNNER_URL = 'https://shiraz.foo/run/';
export const COMPATIBILITY_URL = 'https://shiraz.foo/compatibility/';
export const SOURCE_URL = 'https://github.com/spectre-oss/shiraz';

export const PRODUCT_NAME = 'DroidCloud Browser APK Lab';

export const RUNTIME_NOTICE = {
  kind: 'experimental',
  execution: 'client-side WebAssembly in the Shiraz runner',
  androidSystem: false,
  googlePlayServices: false,
  supportedTargets: ['pure DEX', 'arm64-v8a APKs'],
  limitations: [
    'This is not a complete Android OS or cloud phone.',
    'Google Play Services and Play Integrity are not provided.',
    'APK compatibility is experimental and varies by app.',
    'The APK is selected directly in the external Shiraz runner; DroidCloud does not upload it.',
  ],
} as const;
