// This dashboard opens the separately hosted WasmDroid v7 local-run package.
// The Android 17 emulator runs in the user's browser; Cloudflare Pages serves its assets and relay.
export const WASMDROID_URL = 'https://wasmdroid-runtime.pages.dev/';
export const WASMDROID_REPO = 'https://github.com/Aditya1404Sal/wasmdroid';
export const WASMDROID_LICENSE = 'https://wasmdroid.dev/legal';

export const RUNTIME_RELEASE = 'v7 (self-hosted)';

export interface VersionInfo {
  version: 15 | 16 | 17;
  lineages: string;
  note: string;
}

export const ANDROID_VERSIONS: VersionInfo[] = [
  { version: 17, lineages: 'LineageOS 24', note: 'This packaged self-hosted runtime includes Android 17 only.' },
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
  ram: 'The virtual phone uses about 2048 MB of memory, in addition to the browser itself.',
  download:
    'The first run downloads roughly 1.3 GB of Android image and snapshot data. The browser keeps the runtime data locally for later visits.',
  boot: 'Startup time depends on the device, browser, graphics support and cached assets. No fixed boot-time guarantee.',
  browsers:
    'Use a desktop browser that supports the required JSPI and WebGL2 features. WasmDroid lists Chrome, Edge, Firefox or Opera on computers; iPhone and iPad are not supported.',
  supported: [
    'A real Android 17 / LineageOS 24 environment running locally in the browser through WebAssembly; it is not a streamed cloud phone.',
    'Install compatible arm64 APKs. App compatibility varies.',
    'Add files to the phone and export files or folders from it.',
    'The actual phone state is stored by WasmDroid in that browser. Dashboard device records are separate shortcut labels.',
    'The packaged page includes 1080p and 1440p presets with 4 or 8 CPUs.',
    'Internet through the self-hosted relay supports TCP on web ports 80 and 443.',
  ],
  unsupported: [
    'This packaged self-hosted build includes Android 17 only; Android 15 and 16 are not included.',
    'The relay does not provide UDP and limits each browser connection to five concurrent TCP streams.',
    'Saved Android version, CPU and screen choices in this dashboard are labels only; they are not automatically applied to the emulator.',
    'Only arm64 apps are supported; x86 and x86_64-only apps will not run.',
    'The runtime cannot be embedded in this dashboard because its cross-origin isolation requirements prevent normal iframe embedding.',
    'This is WasmDroid v7, not the current v11 hosted release.',
  ],
};
