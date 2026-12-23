// The real Android runtime DroidCloud launches, and what it genuinely supports.
// These values come from the WasmDroid project itself (README, releases.json), not from us.
// The emulator's own page, pinned to the release whose build a saved phone resumes on.
// The root of that site IS the emulator interface (its phone stage and Start button),
// not a separate marketing page.
export const WASMDROID_URL = 'https://wasmdroid.dev/v11/';
export const WASMDROID_REPO = 'https://github.com/Aditya1404Sal/wasmdroid';
export const WASMDROID_LICENSE = 'https://wasmdroid.dev/legal';

export const RUNTIME_RELEASE = 'v11';
export const RUNTIME_RELEASE_DATE = '2026-12-21';

export interface VersionInfo {
  version: 15 | 16 | 17;
  lineages: string;
  note: string;
}

export const ANDROID_VERSIONS: VersionInfo[] = [
  { version: 15, lineages: 'LineageOS 22.2', note: 'Joining the runtime in v10.1.' },
  { version: 16, lineages: 'LineageOS 23.2', note: 'Stable in the runtime since launch.' },
  { version: 17, lineages: 'LineageOS 24', note: 'The runtime\'s first version, most tested.' },
];

export interface RuntimeFacts {
  ram: string;
  download: string;
  boot: string;
  browsers: string;
  supported: string[];
  unsupported: string[];
}

export const RUNTIME_FACTS: RuntimeFacts = {
  ram: '2048 MB of memory for the phone, plus the browser\'s own',
  download:
    'about 400 MB before Start, the rest streams in after (once per browser, checked by SHA-256)',
  boot: 'the phone is ready to touch about 2.6 seconds after Start',
  browsers: 'Chrome, Edge, Firefox or Opera on a computer; Chrome on Android. No iPhone or iPad.',
  supported: [
    'Real Android: the Linux kernel as WebAssembly running LineageOS, not an emulator skin',
    'Touch and keyboard on the phone\'s screen',
    'Install .apk files and app bundles (.apks, .xapk, .apkm)',
    'File import into the phone\'s Download folder and export back out (up to 1 GB per save)',
    'Save the phone in the browser and continue it later; one saved phone per Android version',
    'A root terminal beside the phone',
    'Internet in the phone through the runtime\'s relay (TCP to web ports, up to 3 MB/s) or your own relay',
    'Google Play services through microG; apps via Aurora Store',
    'Restart Android from the runtime\'s own controls',
  ],
  unsupported: [
    'No shutdown-and-power-off control: the runtime pauses with the tab. Closing the tab is the off switch.',
    'No embedding, verified: the runtime\'s server sends Cross-Origin-Resource-Policy: same-origin and requires cross-origin isolation (WebAssembly threads), so a browser refuses to run it inside another page\'s frame. The phone needs its own tab.',
    'No choosing the Android version by link: pick it in the runtime\'s own pre-start chooser after launching.',
    'arm64 apps only',
  ],
};
