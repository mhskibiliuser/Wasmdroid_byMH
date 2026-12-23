import { useEffect, useState } from 'react';
import { MonitorSmartphone, Plus, RefreshCw, Smartphone } from 'lucide-react';
import { listDevices, type Device } from '@/lib/devices';
import { DeviceCard } from '@/components/DeviceCard';
import { CreateDeviceModal } from '@/components/CreateDeviceModal';
import { DeviceDetailsModal } from '@/components/DeviceDetailsModal';

export default function App() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    listDevices()
      .then((rows) => {
        if (!cancelled) setDevices(rows);
      })
      .catch((e: Error) => {
        if (!cancelled) setLoadError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const details = devices.find((d) => d.id === detailsId) ?? null;

  const running = devices.filter((d) => d.status === 'running').length;
  const versions = new Set(devices.map((d) => d.android_version)).size;

  return (
    <div className="droid-grid-bg min-h-screen">
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="neon-glow flex h-10 w-10 items-center justify-center rounded-xl border border-lime-400/30 bg-lime-400/10">
              <MonitorSmartphone className="h-5 w-5 text-lime-400" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">DroidCloud</h1>
              <p className="text-xs text-zinc-400">
                Self-hosted Android 17 · WasmDroid
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setReloadKey((k) => k + 1)}
              className="rounded-lg border border-zinc-700 p-2 text-zinc-300 transition hover:border-lime-400/50 hover:text-lime-400"
              aria-label="Refresh device list"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setShowCreate(true)}
              className="neon-glow flex items-center gap-2 rounded-lg bg-lime-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-lime-300"
            >
              <Plus className="h-4 w-4" />
              New device
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            icon={<Smartphone className="h-4 w-4 text-lime-400" />}
            label="Devices"
            value={String(devices.length)}
            hint="saved in this browser"
          />
          <StatCard
            icon={<MonitorSmartphone className="h-4 w-4 text-lime-400" />}
            label="Opened before"
            value={String(running)}
            hint="launch history only"
          />
          <StatCard
            icon={<span className="neon-lime text-sm font-bold">A</span>}
            label="Saved Android labels"
            value={String(versions)}
            hint="this runtime includes Android 17 only"
          />
        </section>

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl">Your devices</h2>
          <p className="text-sm text-zinc-400">
            Each device opens your self-hosted WasmDroid runtime in a separate tab
          </p>
        </div>

        {loadError ? (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-6 text-sm text-red-300">
            Could not load your devices: {loadError}
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/60"
              />
            ))}
          </div>
        ) : devices.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-700 p-12 text-center">
            <MonitorSmartphone className="mx-auto mb-4 h-10 w-10 text-zinc-600" />
            <h3 className="mb-1">No devices yet</h3>
            <p className="mb-6 text-sm text-zinc-400">
              Create a device shortcut and saved preferences for the browser runtime.
            </p>
            <button
              onClick={() => setShowCreate(true)}
              className="neon-glow inline-flex items-center gap-2 rounded-lg bg-lime-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-lime-300"
            >
              <Plus className="h-4 w-4" />
              Create a device
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {devices.map((d) => (
              <DeviceCard key={d.id} device={d} onOpen={() => setDetailsId(d.id)} />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-zinc-800/80 py-6">
        <div className="mx-auto max-w-7xl px-4 text-xs text-zinc-500 sm:px-6">
          This is a browser-based Android 17 emulator, not a streamed cloud phone. The runtime is served
          separately from Cloudflare Pages; the phone itself runs in your browser. Android is a trademark
          of Google LLC.
        </div>
      </footer>

      {showCreate && (
        <CreateDeviceModal
          onClose={() => setShowCreate(false)}
          onCreated={(d) => {
            setShowCreate(false);
            setDevices((prev) => [d, ...prev]);
          }}
        />
      )}

      {details && (
        <DeviceDetailsModal
          device={details}
          onClose={() => setDetailsId(null)}
          onChanged={(d) =>
            setDevices((prev) => prev.map((x) => (x.id === d.id ? d : x)))
          }
          onDeleted={(id) => {
            setDetailsId(null);
            setDevices((prev) => prev.filter((x) => x.id !== id));
          }}
        />
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 transition hover:border-lime-400/30">
      <div className="mb-2 flex items-center gap-2 text-sm text-zinc-400">
        {icon}
        {label}
      </div>
      <div className="text-2xl font-semibold text-lime-400">{value}</div>
      <div className="text-xs text-zinc-500">{hint}</div>
    </div>
  );
}
