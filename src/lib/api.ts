export type DeviceStatus = 'running' | 'stopped' | 'starting' | 'error';
export type Device = { id: string; name: string; status: DeviceStatus; androidVersion?: string; architecture?: string; updatedAt?: string };
export type Health = { status: string; provider?: string };
const trim = (s: string) => s.replace(/\/+$/, '');
export class CloudroidApi {
  constructor(private baseUrl: string, private token: string) {}
  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${this.token}`);
    if (init.body && !(init.body instanceof FormData)) headers.set('Content-Type', 'application/json');
    const response = await fetch(`${trim(this.baseUrl)}${path}`, { ...init, headers });
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}: ${(await response.text()).slice(0, 240)}`);
    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
  }
  health() { return this.request<Health>('/api/health'); }
  devices() { return this.request<{ devices: Device[] }>('/api/devices'); }
  action(id: string, action: 'start' | 'stop' | 'reboot') {
    return this.request<void>(`/api/devices/${encodeURIComponent(id)}/${action}`, { method: 'POST' });
  }
  screenUrl(id: string) { return `${trim(this.baseUrl)}/api/devices/${encodeURIComponent(id)}/screen`; }
}