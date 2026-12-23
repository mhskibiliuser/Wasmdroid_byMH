import { supabase } from './supabase';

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

export async function listDevices(): Promise<Device[]> {
  const { data, error } = await supabase
    .from('devices')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createDevice(input: NewDevice): Promise<Device> {
  const { data, error } = await supabase
    .from('devices')
    .insert(input)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateDevice(
  id: string,
  patch: Partial<Pick<Device, 'name' | 'status' | 'last_started_at'>>
): Promise<void> {
  const { error } = await supabase
    .from('devices')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteDevice(id: string): Promise<void> {
  const { error } = await supabase.from('devices').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
