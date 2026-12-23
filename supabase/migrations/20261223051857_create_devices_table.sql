/*
# Create devices table for DroidCloud

1. Plain-English summary
   DroidCloud is a dashboard that manages browser-based Android cloud phones running on the
   WasmDroid WebAssembly runtime. Each record represents one virtual phone the user created:
   its name, the Android version it runs, its hardware preset, and when it was last started.
   The dashboard reads this table to list devices and writes to it when a device is created,
   renamed, started, or deleted.

2. New Tables
   - `devices`
     - `id` (uuid, primary key, auto-generated)
     - `name` (text, not null) — the device's display name
     - `android_version` (integer, not null) — Android major version: 15, 16 or 17
     - `cpu_count` (integer, not null, default 4) — virtual CPU count: 4 or 8
     - `resolution` (text, not null, default '1080') — screen preset: '1080' or '1440'
     - `status` (text, not null, default 'stopped') — last known power state: 'stopped' or 'running'
     - `last_started_at` (timestamptz, nullable) — when the phone was last launched
     - `created_at` (timestamptz, default now())
     - `updated_at` (timestamptz, default now())

3. Security
   - Row Level Security is ENABLED on `devices`.
   - This is a single-tenant app with no sign-in, so policies target `anon, authenticated`
     and intentionally allow full CRUD to any visitor (documented shared data).
   - Grants: SELECT, INSERT, UPDATE, DELETE on `devices` to `anon` and `authenticated`.

4. Notes
   - No user_id column: the app has no authentication by design.
   - The actual phone storage (system image, snapshots, installed apps) lives inside the
     WasmDroid runtime's own browser storage, not in this table.
*/

CREATE TABLE IF NOT EXISTS devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  android_version integer NOT NULL CHECK (android_version IN (15, 16, 17)),
  cpu_count integer NOT NULL DEFAULT 4 CHECK (cpu_count IN (4, 8)),
  resolution text NOT NULL DEFAULT '1080' CHECK (resolution IN ('1080', '1440')),
  status text NOT NULL DEFAULT 'stopped' CHECK (status IN ('stopped', 'running')),
  last_started_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE devices ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON devices TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can view devices" ON devices;
CREATE POLICY "Anyone can view devices"
ON devices FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can create devices" ON devices;
CREATE POLICY "Anyone can create devices"
ON devices FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update devices" ON devices;
CREATE POLICY "Anyone can update devices"
ON devices FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can delete devices" ON devices;
CREATE POLICY "Anyone can delete devices"
ON devices FOR DELETE
TO anon, authenticated
USING (true);
