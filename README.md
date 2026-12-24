# Cloudroid

Cloudroid is a browser-based control panel for a separately hosted Android device service.

**Important:** this repository is the dashboard only. It does not contain an Android emulator, host Android, or bypass app/platform compatibility restrictions. A compatible Android host and a small Cloudroid Bridge API must be deployed separately.

## Development

```sh
npm install
npm run dev
npm run build
npm run typecheck
npm run lint
```

## Connect a host

Open **Settings → Host connection** and enter the HTTPS base URL of a Cloudroid Bridge API. The dashboard expects:

- `GET /api/health` → `{ "status": "ok", "provider": "..." }`
- `GET /api/devices` → `{ "devices": [{ "id": "...", "name": "...", "status": "running|stopped|starting|error", "androidVersion": "...", "architecture": "...", "updatedAt": "..." }] }`
- `POST /api/devices/:id/start`
- `POST /api/devices/:id/stop`
- `POST /api/devices/:id/reboot`

The optional screen endpoint is `GET /api/devices/:id/screen` and should return an image stream suitable for an `img` element. APK installation is intentionally not wired to an assumed provider API: implement it in the bridge only if your host supports it and the use is permitted.

The bridge must enforce authentication and authorization server-side, validate uploads, and never expose host credentials to the browser. The dashboard keeps the entered bearer token in memory only; refreshing clears it.

## Security

- Use HTTPS for the bridge.
- Never put host root credentials or Docker socket access in this frontend.
- Do not expose an unauthenticated ADB endpoint to the public internet.
- This project does not implement emulator-detection evasion or platform-policy workarounds.
