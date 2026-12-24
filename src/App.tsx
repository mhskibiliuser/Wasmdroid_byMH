import { useMemo } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  Cpu,
  FileUp,
  Gauge,
  Globe2,
  HardDrive,
  MonitorSmartphone,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';

const RUNNER_URL = 'https://shiraz.foo/run/';
const COMPATIBILITY_URL = 'https://shiraz.foo/compatibility/';
const SOURCE_URL = 'https://github.com/spectre-oss/shiraz';

type Check = { label: string; ok: boolean; detail: string };

function getChecks(): Check[] {
  const webAssembly = typeof WebAssembly !== 'undefined';
  const jspi = webAssembly &&
    typeof (WebAssembly as unknown as { Suspending?: unknown }).Suspending === 'function';
  let webgl2 = false;
  try {
    webgl2 = !!document.createElement('canvas').getContext('webgl2');
  } catch {
    webgl2 = false;
  }

  return [
    {
      label: 'Secure browser context',
      ok: window.isSecureContext,
      detail: window.isSecureContext ? 'HTTPS is enabled.' : 'Open this site over HTTPS.',
    },
    {
      label: 'WebAssembly',
      ok: webAssembly,
      detail: webAssembly ? 'WebAssembly is available.' : 'This browser does not expose WebAssembly.',
    },
    {
      label: 'WebAssembly JSPI',
      ok: jspi,
      detail: jspi ? 'JSPI appears to be available.' : 'Use a current Chrome or Edge build with JSPI support.',
    },
    {
      label: 'WebGL 2',
      ok: webgl2,
      detail: webgl2 ? 'WebGL 2 is available.' : 'Enable hardware acceleration or try another browser.',
    },
  ];
}

export default function App() {
  const checks = useMemo(getChecks, []);
  const ready = checks.every((check) => check.ok);

  return (
    <div className="droid-grid-bg min-h-screen">
      <header className="sticky top-0 z-20 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <a href="#" className="flex items-center gap-3">
            <div className="neon-glow flex h-10 w-10 items-center justify-center rounded-xl border border-lime-400/30 bg-lime-400/10">
              <MonitorSmartphone className="h-5 w-5 text-lime-400" />
            </div>
            <div>
              <div className="text-lg font-semibold tracking-tight">DroidCloud</div>
              <div className="text-xs text-zinc-500">Browser APK Lab</div>
            </div>
          </a>
          <a
            href={SOURCE_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-2 text-sm text-zinc-400 transition hover:text-lime-300 sm:flex"
          >
            Open-source project <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
        <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-lime-400/20 bg-lime-400/5 px-3 py-1.5 text-xs font-medium text-lime-300">
              <Sparkles className="h-3.5 w-3.5" />
              Runs in your browser
            </div>
            <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
              Your APK.
              <span className="block text-lime-400">Your browser.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-zinc-400 sm:text-lg">
              Open the real Shiraz WebAssembly runner to try supported Android apps in a browser tab.
              Your APK is processed on your device; this dashboard does not upload or store it.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href={RUNNER_URL}
                target="_blank"
                rel="noreferrer"
                className="neon-glow inline-flex items-center justify-center gap-2 rounded-xl bg-lime-400 px-6 py-3.5 text-sm font-semibold text-zinc-950 transition hover:bg-lime-300"
              >
                <FileUp className="h-4 w-4" />
                Open APK runner
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href={COMPATIBILITY_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/70 px-6 py-3.5 text-sm font-medium text-zinc-200 transition hover:border-lime-400/40 hover:text-lime-300"
              >
                Check app compatibility
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
            <p className="mt-4 text-xs text-zinc-500">
              The runner opens in a separate tab. Select your APK there.
            </p>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-5 shadow-2xl shadow-black/30 sm:p-7">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Browser readiness</div>
                <div className="mt-1 text-xs text-zinc-500">Quick local feature check</div>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${ready ? 'bg-lime-400/10 text-lime-300' : 'bg-amber-400/10 text-amber-300'}`}>
                {ready ? 'Looks ready' : 'Check requirements'}
              </span>
            </div>
            <div className="space-y-3">
              {checks.map((check) => (
                <div key={check.label} className="flex items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3.5">
                  {check.ok
                    ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lime-400" />
                    : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />}
                  <div>
                    <div className="text-sm font-medium text-zinc-200">{check.label}</div>
                    <div className="mt-1 text-xs leading-5 text-zinc-500">{check.detail}</div>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs leading-5 text-zinc-500">
              This is only a browser feature check. The Shiraz runner performs its own checks when it starts.
            </p>
          </div>
        </section>

        <section className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <InfoCard icon={<Cpu />} title="WebAssembly" text="The app runtime executes in the browser, not on a remote Android server." />
          <InfoCard icon={<HardDrive />} title="Local processing" text="Your selected APK stays in the runner's browser session." />
          <InfoCard icon={<Gauge />} title="Compatibility varies" text="Pure DEX and arm64-v8a apps are the main supported targets." />
          <InfoCard icon={<ShieldCheck />} title="No Play Services" text="Google Play Services and Play Integrity-dependent apps are not provided." />
        </section>

        <section className="mt-10 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <div>
              <h2 className="text-sm font-semibold text-amber-200">Important limitations</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                This is an experimental Android app compatibility runner, not a complete Android phone or cloud emulator.
                It does not boot Android, include a home screen or Play Store, or guarantee that an APK will work.
                Heavy apps and games may be slow or incompatible. Only use APKs you trust.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-10 flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-800 text-lime-300">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Ready to try an app?</h2>
              <p className="mt-1 text-xs text-zinc-500">The actual runtime is maintained by the Shiraz project.</p>
            </div>
          </div>
          <a href={RUNNER_URL} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-lg border border-lime-400/30 px-4 py-2.5 text-sm font-medium text-lime-300 transition hover:bg-lime-400/10">
            Launch Shiraz <Globe2 className="h-4 w-4" />
          </a>
        </section>
      </main>

      <footer className="border-t border-zinc-800/80 py-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>DroidCloud is an independent launcher and is not affiliated with Shiraz.</span>
          <a href={SOURCE_URL} target="_blank" rel="noreferrer" className="hover:text-lime-300">Shiraz source code <ArrowUpRight className="inline h-3 w-3" /></a>
        </div>
      </footer>
    </div>
  );
}

function InfoCard({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <article className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
      <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-lime-400/10 text-lime-300">
        {icon}
      </div>
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="mt-2 text-xs leading-5 text-zinc-500">{text}</p>
    </article>
  );
}
