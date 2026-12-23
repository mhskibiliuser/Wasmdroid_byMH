import { useState } from 'react';
import {
  X,
  ExternalLink,
  Trash2,
  Pencil,
  Check,
  Download,
  Package,
  Wifi,
  Terminal,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { deleteDevice, updateDevice, type Device } from '@/lib/devices';
import {
  WASMDROID_URL,
  WASMDROID_REPO,
  WASMDROID_LICENSE,
  RUNTIME_FACTS,
  RUNTIME_RELEASE,
} from '@/lib/runtime';

export function DeviceDetailsModal({
  device,
  onClose,
  onChanged,
  onDeleted,
}: {
  device: Device;
  onClose: () => void;
  onChanged: (device: Device) => void;
  onDeleted: (id: string) => void;
}) {
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(device.name);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const patch = async (next: Partial<Device>) => {
    setBusy(true);
    setError(null);
    try {
      await updateDevice(device.id, next);
      onChanged({ ...device, ...next });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the change.');
    } finally {
      setBusy(false);
    }
  };

  const launch = async () => {
    // Open synchronously inside the click handler so popup blockers can allow it.
    const runtimeTab = window.open(WASMDROID_URL, '_blank');
    if (!runtimeTab) {
      setError('The browser blocked the new tab. Allow pop-ups for this dashboard, then try again.');
      return;
    }
    runtimeTab.opener = null;
    await patch({ status: 'running', last_started_at: new Date().toISOString() });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            {renaming ? (
              <div className="flex items-center gap-2">
                <input
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  maxLength={40}
                  className="w-56 rounded-lg border border-lime-400/60 bg-zinc-950 px-3 py-1.5 text-base outline-none"
                  autoFocus
                />
                <button
                  onClick={async () => {
                    const trimmed = nameDraft.trim();
                    if (trimmed && trimmed !== device.name) {
                      await patch({ name: trimmed });
                    }
                    setRenaming(false);
                  }}
                  className="rounded-lg bg-lime-400 p-1.5 text-zinc-950"
                  aria-label="Save name"
                >
                  <Check className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h2 className="text-xl">{device.name}</h2>
                <button
                  onClick={() => {
                    setNameDraft(device.name);
                    setRenaming(true);
                  }}
                  className="rounded p-1 text-zinc-500 transition hover:text-lime-400"
                  aria-label="Rename device"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <p className="mt-1 text-sm text-zinc-400">
              Saved preference: Android {device.android_version} · {device.resolution}p · {device.cpu_count} CPUs (not applied automatically)
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Launch */}
        <div className="neon-glow mb-6 rounded-xl border border-lime-400/30 bg-lime-400/5 p-5">
          <h3 className="mb-1 text-lime-400">Launch this phone</h3>
          <p className="mb-4 text-sm text-zinc-300">
            Opens the official WasmDroid runtime in a separate tab. Choose Android {device.android_version}
            there (the dashboard cannot preselect it), configure the phone and press Start.
            WasmDroid stores the actual phone in that browser; this dashboard only stores its
            device label and saved preferences.
          </p>
          <button
            onClick={launch}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-lg bg-lime-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-lime-300 disabled:opacity-50"
          >
            <ExternalLink className="h-4 w-4" />
            Open the emulator
          </button>
          <p className="mt-3 text-xs text-zinc-500">
            The first visit downloads substantial assets; the exact size varies. Allow roughly 2 GB
            for the virtual phone plus browser memory. Use a supported browser with WebGL2 and JSPI.
          </p>
        </div>

        {/* What the runtime really does */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FactsList
            icon={<CheckCircle2 className="h-4 w-4 text-lime-400" />}
            title="Works on this device"
            items={RUNTIME_FACTS.supported}
            itemClass="text-zinc-300"
            bullet={<Check className="mt-0.5 h-3 w-3 shrink-0 text-lime-400" />}
          />
          <FactsList
            icon={<AlertTriangle className="h-4 w-4 text-amber-400" />}
            title="Honest limits"
            items={RUNTIME_FACTS.unsupported}
            itemClass="text-zinc-400"
            bullet={<XCircle className="mt-0.5 h-3 w-3 shrink-0 text-zinc-600" />}
          />
        </div>

        {/* Quick guide for the runtime's own controls */}
        <div className="mb-6 rounded-xl border border-zinc-800 bg-zinc-950 p-5">
          <h3 className="mb-3 text-sm text-zinc-300">In the runtime tab</h3>
          <ul className="grid grid-cols-1 gap-2 text-sm text-zinc-400 sm:grid-cols-2">
            <li className="flex items-start gap-2">
              <Package className="mt-0.5 h-4 w-4 shrink-0 text-lime-400/70" />
              Use WasmDroid's APK install control for compatible arm64 APK files
            </li>
            <li className="flex items-start gap-2">
              <Download className="mt-0.5 h-4 w-4 shrink-0 text-lime-400/70" />
              "Add files" imports into Download; "Get files" exports back out
            </li>
            <li className="flex items-start gap-2">
              <Wifi className="mt-0.5 h-4 w-4 shrink-0 text-lime-400/70" />
              Internet via the runtime's relay, or your own private relay
            </li>
            <li className="flex items-start gap-2">
              <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-lime-400/70" />
              The runtime provides a terminal alongside the phone
            </li>
          </ul>
        </div>

        {error && (
          <p className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}

        {/* Footer actions */}
        <div className="flex items-center justify-between border-t border-zinc-800 pt-4">
          <div>
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-red-300">Delete this device?</span>
                <button
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await deleteDevice(device.id);
                      onDeleted(device.id);
                    } catch (e) {
                      setError(e instanceof Error ? e.message : 'Could not delete.');
                      setBusy(false);
                    }
                  }}
                  disabled={busy}
                  className="rounded-lg bg-red-500 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-red-400 disabled:opacity-50"
                >
                  Delete
                </button>
                <button
                  onClick={() => setConfirmDelete(false)}
                  className="text-sm text-zinc-400 hover:text-zinc-200"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                className="flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
                Delete device
              </button>
            )}
          </div>
          <span className="text-xs text-zinc-600">
            Created {new Date(device.created_at).toLocaleDateString()}
          </span>
        </div>

        {/* Attribution */}
        <div className="mt-4 border-t border-zinc-800 pt-4 text-xs text-zinc-600">
          Android runs on the{' '}
          <a
            href={WASMDROID_REPO}
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-400 underline decoration-zinc-700 underline-offset-2 hover:text-lime-400"
          >
            WasmDroid
          </a>{' '}
          runtime, release {RUNTIME_RELEASE}, MIT licensed — an
          independent project, not affiliated with Google or LineageOS.{' '}
          <a
            href={WASMDROID_LICENSE}
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-400 underline decoration-zinc-700 underline-offset-2 hover:text-lime-400"
          >
            Legal &amp; attribution
          </a>
          .
        </div>
      </div>
    </div>
  );
}

function FactsList({
  icon,
  title,
  items,
  bullet,
  itemClass,
}: {
  icon: React.ReactNode;
  title: string;
  items: string[];
  bullet: React.ReactNode;
  itemClass: string;
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
      <div className="mb-3 flex items-center gap-2 text-sm font-medium text-zinc-200">
        {icon}
        {title}
      </div>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item} className={`flex items-start gap-2 text-xs leading-relaxed ${itemClass}`}>
            {bullet}
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
