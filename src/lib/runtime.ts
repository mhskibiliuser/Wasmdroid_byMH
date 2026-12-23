// The dashboard currently opens the official hosted WasmDroid runtime.
// It does not yet host the runtime assets itself or provision a cloud VM.
export const WASMDROID_URL = 'https://wasmdroid.dev/v11/';
export const WASMDROID_REPO = 'https://github.com/Aditya1404Sal/wasmdroid';
export const WASMDROID_LICENSE = 'https://wasmdroid.dev/legal';

export const RUNTIME_RELEASE = 'v11';

export interface VersionInfo {
  version: 15 | 16 | 17;
  lineages: string;
  note: string;
}

export const ANDROID_VERSIONS: VersionInfo[] = [
  { version: 15, lineages: 'LineageOS 22.2', note: 'Choose this version in WasmDroid after launch.' },
  { version: 16, lineages: 'LineageOS 23.2', note: 'Choose this version in WasmDroid after launch.' },
  { version: 17, lineages: 'LineageOS 24', note: 'Choose this version in WasmDroid after launch.' },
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
  ram: 'The virtual phone uses about 2048 MB, in addition to the browser itself.',
  download:
    'The first visit downloads large runtime and phone assets. Exact size depends on the selected phone and release; use Wi-Fi if possible.',
  boot: 'Startup time depends on the device, browser, graphics support and cached assets. No fixed boot-time guarantee.',
  browsers:
    'The project checks for required browser features including JSPI and WebGL2. Its README lists Chrome, Edge, Firefox or Opera on computers, and Chrome on Android. iPhone and iPad are not supported.',
  supported: [
    'A real Android/LineageOS environment running locally in the browser through WebAssembly; this is not a streamed cloud phone.',
    'Install compatible arm64 APKs. App compatibility varies.',
    'Add files to the phone and export files or folders from it; exported saves are limited to 1 GB.',
    'Saved phone state is kept by the runtime in that browser. Dashboard device records are separate from the phone itself.',
    'Up to 8 phones in separate tabs in one browser, subject to the runtime limits.',
    'Internet through the project's relay: TCP to web ports, no UDP, with a per-visitor speed limit.',
  ],
  unsupported: [
    'This dashboard currently opens the official WasmDroid site in a new tab; it does not self-host the emulator yet.',
    'The saved Android version, CPU and screen choices in this dashboard are labels only. Select the actual configuration in WasmDroid.',
    'Only arm64 apps are supported; x86 and x86_64-only apps will not run.',
    'iPhone and iPad are not supported. The phone needs WebGL2, JSPI and substantial browser memory.',
    'The public relay does not provide unrestricted networking: UDP is unavailable and only web-port TCP traffic is supported.',
    'The runtime cannot be embedded in this dashboard because its cross-origin isolation requirements prevent normal iframe embedding.',
  ],
};
