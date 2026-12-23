import { useState } from 'react';
import { X, Smartphone } from 'lucide-react';
import { createDevice, type AndroidVersion, type Device } from '@/lib/devices';
import { ANDROID_VERSIONS } from '@/lib/runtime';

export function CreateDeviceModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (device: Device) => void;
}) {
  const [name, setName] = useState('');
  const [version, setVersion] = useState<AndroidVersion>(17);
  const [cpus, setCpus] = useState<4 | 8>(4);
  const [resolution, setResolution] = useState<'1080' | '1440'>('1080');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Give your device a name.');
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const device = await createDevice({
        name: trimmed,
        android_version: version,
        cpu_count: cpus,
        resolution,
      });
      onCreated(device);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create the device.');
      setCreating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-lime-400/30 bg-lime-400/10">
              <Smartphone className="h-4 w-4 text-lime-400" />
            </div>
            <h2 className="text-lg">New device shortcut</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <label htmlFor="device-name" className="mb-1.5 block text-sm text-zinc-300">
              Device name
            </label>
            <input
              id="device-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Work phone, Test device"
              maxLength={40}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm outline-none transition placeholder:text-zinc-600 focus:border-lime-400/60"
              autoFocus
            />
          </div>

          <div>
            <span className="mb-1.5 block text-sm text-zinc-300">Android version (this runtime includes Android 17 only)</span>
            <div className="grid grid-cols-1 gap-2">
              {ANDROID_VERSIONS.map((v) => (
                <button
                  key={v.version}
                  onClick={() => setVersion(v.version)}
                  className={`rounded-lg border p-3 text-center transition ${
                    version === v.version
                      ? 'neon-border border-lime-400/60 bg-lime-400/10'
                      : 'border-zinc-700 bg-zinc-950 hover:border-zinc-500'
                  }`}
                >
                  <div
                    className={`text-lg font-semibold ${
                      version === v.version ? 'text-lime-400' : 'text-zinc-200'
                    }`}
                  >
                    {v.version}
                  </div>
                  <div className="text-[11px] text-zinc-500">{v.lineages}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="mb-1.5 block text-sm text-zinc-300">CPU preference (not applied)</span>
              <div className="flex gap-2">
                {([4, 8] as const).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCpus(c)}
                    className={`flex-1 rounded-lg border py-2 text-sm transition ${
                      cpus === c
                        ? 'border-lime-400/60 bg-lime-400/10 text-lime-400'
                        : 'border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-500'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="mb-1.5 block text-sm text-zinc-300">Screen preference (not applied)</span>
              <div className="flex gap-2">
                {(['1080', '1440'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setResolution(r)}
                    className={`flex-1 rounded-lg border py-2 text-sm transition ${
                      resolution === r
                        ? 'border-lime-400/60 bg-lime-400/10 text-lime-400'
                        : 'border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-500'
                    }`}
                  >
                    {r}p
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={onClose}
              className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 transition hover:border-zinc-500"
            >
              Cancel
            </button>
            <button
              onClick={submit}
              disabled={creating}
              className="neon-glow rounded-lg bg-lime-400 px-5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-lime-300 disabled:opacity-50"
            >
              {creating ? 'Creating…' : 'Create shortcut'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
