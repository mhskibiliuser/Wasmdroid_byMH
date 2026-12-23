import { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Copy, ExternalLink, MonitorSmartphone, Server, ShieldAlert } from 'lucide-react';

const STORAGE_KEY = 'droidcloud.holtdroid.url.v1';

export default function App() {
  const [endpoint, setEndpoint] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      setEndpoint(window.localStorage.getItem(STORAGE_KEY) ?? '');
    } catch {
      // Storage may be disabled by the browser; the URL can still be entered manually.
    }
  }, []);

  function saveEndpoint() {
    const value = endpoint.trim().replace(/\/$/, '');
    if (!value) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
      setEndpoint(value);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1800);
    } catch {
      setSaved(false);
    }
  }

  const validUrl = /^https?:\/\//i.test(endpoint.trim());

  return (
    <div className="droid-grid-bg min-h-screen text-zinc-100">
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4 sm:px-6">
          <div className="neon-glow flex h-10 w-10 items-center justify-center rounded-xl border border-lime-400/30 bg-lime-400/10">
            <MonitorSmartphone className="h-5 w-5 text-lime-400" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">DroidCloud</h1>
            <p className="text-xs text-zinc-400">Holtdroid browser portal</p>
          </div>
          <span className="ml-auto rounded-full border border-lime-400/20 bg-lime-400/10 px-3 py-1 text-xs text-lime-300">Holtdroid selected</span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <section className="mb-8 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 sm:p-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-lime-400/20 bg-lime-400/10 px-3 py-1 text-xs text-lime-300">
            <span className="h-2 w-2 rounded-full bg-lime-400" /> Selected Android runtime
          </div>
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Your Android device, in a browser tab.</h2>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-400">
            DroidCloud now uses Holtdroid as its planned runtime. Holtdroid runs Android in containers on a compatible Linux host and streams the device screen to your browser.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="https://github.com/holtdroid/holtdroid" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2.5 text-sm text-zinc-200 transition hover:border-lime-400/50 hover:text-lime-300">
              Holtdroid project <ExternalLink className="h-4 w-4" />
            </a>
            <a href="https://holtdroid.dev/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2.5 text-sm text-zinc-200 transition hover:border-lime-400/50 hover:text-lime-300">
              Documentation <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </section>

        <section className="mb-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
          <div className="mb-4 flex items-center gap-3">
            <Server className="h-5 w-5 text-lime-400" />
            <div>
              <h3 className="font-semibold">Connect to your Holtdroid server</h3>
              <p className="text-xs text-zinc-500">Enter the HTTPS address of a deployed Holtdroid instance.</p>
            </div>
          </div>
          <label htmlFor="endpoint" className="mb-2 block text-sm text-zinc-300">Holtdroid server URL</label>
          <input
            id="endpoint"
            type="url"
            value={endpoint}
            onChange={(event) => { setEndpoint(event.target.value); setSaved(false); }}
            placeholder="https://your-private-holtdroid.example"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-lime-400/60"
            autoComplete="url"
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!validUrl}
              onClick={saveEndpoint}
              className="rounded-lg bg-lime-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saved ? 'Saved' : 'Save server'}
            </button>
            <a
              href={validUrl ? endpoint.trim() : undefined}
              target="_blank"
              rel="noreferrer"
              aria-disabled={!validUrl}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm transition ${validUrl ? 'border-zinc-700 text-zinc-200 hover:border-lime-400/50 hover:text-lime-300' : 'pointer-events-none border-zinc-800 text-zinc-600'}`}
            >
              Open Android portal <ExternalLink className="h-4 w-4" />
            </a>
          </div>
          <p className="mt-3 text-xs text-zinc-500">The address is saved only in this browser profile. No server is contacted until you open it.</p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-5">
            <div className="mb-2 flex items-center gap-2 text-amber-300"><ShieldAlert className="h-4 w-4" /> Hosting requirement</div>
            <p className="text-sm leading-6 text-zinc-300">Holtdroid needs Docker and Android binder support on a Linux host. The existing 256 MB HOKAS Node.js service cannot run its Android containers.</p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
            <div className="mb-2 flex items-center gap-2 text-lime-300"><CheckCircle2 className="h-4 w-4" /> Project status</div>
            <p className="text-sm leading-6 text-zinc-300">The deployment files are prepared separately. The actual Android runtime is not live until a compatible host is connected and tested.</p>
          </div>
        </section>

        <footer className="mt-10 border-t border-zinc-800 pt-5 text-xs leading-5 text-zinc-500">
          DroidCloud is an independent launcher for Holtdroid. Holtdroid and redroid are separate open-source projects. Android is a trademark of Google LLC.
        </footer>
      </main>
    </div>
  );
}
