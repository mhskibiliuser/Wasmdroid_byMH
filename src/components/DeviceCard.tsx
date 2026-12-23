import { Smartphone, ChevronRight } from 'lucide-react';
import type { Device } from '@/lib/devices';

export function DeviceCard({ device, onOpen }: { device: Device; onOpen: () => void }) {
  const running = device.status === 'running';
  return (
    <button
      onClick={onOpen}
      className="group rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 text-left transition hover:border-lime-400/40 hover:bg-zinc-900"
    >
      <div className="mb-4 flex items-start justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800 transition group-hover:border-lime-400/40 group-hover:bg-lime-400/10">
          <Smartphone className="h-5 w-5 text-lime-400" />
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
            running
              ? 'border-lime-400/40 bg-lime-400/10 text-lime-400'
              : 'border-zinc-700 bg-zinc-800 text-zinc-400'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${running ? 'bg-lime-400' : 'bg-zinc-500'}`}
          />
          {running ? 'Opened before' : 'Not opened'}
        </span>
      </div>

      <h3 className="mb-1 truncate">{device.name}</h3>
      <p className="text-sm text-zinc-400">
        Android {device.android_version} · {device.resolution}p · {device.cpu_count} CPUs
      </p>

      <div className="mt-4 flex items-center justify-between text-xs text-zinc-500">
        <span>
          {device.last_started_at
            ? `Last started ${new Date(device.last_started_at).toLocaleDateString()}`
            : 'Never started'}
        </span>
        <ChevronRight className="h-4 w-4 text-zinc-600 transition group-hover:text-lime-400" />
      </div>
    </button>
  );
}
