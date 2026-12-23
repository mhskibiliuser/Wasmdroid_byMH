# Holtdroid deployment experiment

This directory adapts the upstream Holtdroid project for a separate browser-based Android runtime experiment.

## Important: host requirements

Holtdroid is the selected candidate because it combines Android-in-container (redroid) with a browser UI and screen streaming. It is **not** a Node.js-only app and cannot run on the current HOKAS instance.

Required host:
- Dedicated Linux x86_64 or arm64 machine.
- Docker Engine 25+ with Docker Compose.
- Android binderfs support in the host kernel (CONFIG_ANDROID_BINDERFS).
- Enough memory, CPU and disk for Android sessions and downloaded browser/WebView builds. This is substantially more than the current 256 MB HOKAS service.
- Host access to Docker and the ability to run the Android session containers.

Check the kernel before attempting deployment:

```sh
grep -w binder /proc/devices
```

If binder is absent, this deployment will not boot Android. Do not try to solve this by changing the Node.js startup command or by installing Android CLI inside HOKAS.

## Start on a suitable, private Linux host

From this directory:

```sh
docker compose up -d
docker compose ps
```

Then open http://127.0.0.1:8080 on the host.

The API port is deliberately bound to loopback. The upstream lightweight configuration disables built-in authentication, so **do not expose this service directly to the public internet**. If remote access is added later, put a properly authenticated HTTPS gateway in front of it and review the upstream security guidance first.

The Docker provider mounts the host Docker socket. Run this only on a dedicated, isolated machine—not alongside sensitive workloads or services.

## What this does and does not do

- Uses upstream Holtdroid and its redroid session image; it does not fork or copy the Android implementation.
- Provides a browser-based control interface when the host requirements are met.
- Stores app/session data in Docker volumes.
- Does not run on the current HOKAS Node.js 26 / 256 MB service.
- Has not been boot-tested in this repository because no binderfs-capable Linux host is attached to this project.
- Does not modify or remove the existing WasmDroid runtime.

## Upstream references

- Holtdroid source: https://github.com/holtdroid/holtdroid
- Holtdroid deployment documentation: https://holtdroid.dev/
- redroid kernel requirements: https://github.com/remote-android/redroid-doc

## Updating

This compose file is adapted from upstream holtdroid/holtdroid deploy/docker/compose.yaml at the time of writing. Review upstream changes before updating the image tags or configuration. The :main image tags track upstream main and are not immutable.
