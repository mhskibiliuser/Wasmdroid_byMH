export type AndroidVersion = 15 | 16 | 17;
export type DeviceStatus = 'stopped' | 'running';

export interface Device {
  id: string;
  name: string;
  android_version: AndroidVersion;
  cpu_count: 4 | 8;
  resolution: '1080' | '1440';
  status: DeviceStatus;
  last_started_at: string | null;
  created_at: string;
  updated_at: string;
}

export type NewDevice = Pick<
  Device,
  'name' | 'android_version' | 'cpu_count' | 'resolution'
>;

const STORAGE_KEY = 'droidcloud.devices.v1';

function readDevices(): Device[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is Device =>
      !!item &&
      typeof item === 'object' &&
      typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      [15, 16, 17].includes(item.android_version) &&
      [4, 8].includes(item.cpu_count) &&
      ['1080', '1440'].includes(item.resolution) &&
      ['stopped', 'running'].includes(item.status) &&
      typeof item.created_at === 'string' &&
      typeof item.updated_at === 'string'
    );
  } catch {
    return [];
  }
}

function writeDevices(devices: Device[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(devices));
  } catch {
    throw new Error('Could not save device details in this browser. Check available site storage and try again.');
  }
}

export async function listDevices(): Promise<Device[]> {
  return readDevices().sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function createDevice(input: NewDevice): Promise<Device> {
  const now = new Date().toISOString();
  const device: Device = {
    ...input,
    id: crypto.randomUUID(),
    status: 'stopped',
    last_started_at: null,
    created_at: now,
    updated_at: now,
  };
  writeDevices([device, ...readDevices()]);
  return device;
}

export async function updateDevice(
  id: string,
  patch: Partial<Pick<Device, 'name' | 'status' | 'last_started_at'>>
): Promise<void> {
  const devices = readDevices();
  const index = devices.findIndex((device) => device.id === id);
  if (index < 0) throw new Error('This device record is no longer in this browser.');
  devices[index] = { ...devices[index], ...patch, updated_at: new Date().toISOString() };
  writeDevices(devices);
}

export async function deleteDevice(id: string): Promise<void> {
  writeDevices(readDevices().filter((device) => device.id !== id));
}
