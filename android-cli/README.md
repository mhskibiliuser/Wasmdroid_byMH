# Android CLI virtual-device experiment

This is an **experimental, separate runtime** for the DroidCloud repository. It does not replace the existing WasmDroid runtime or modify the current HOKAS deployment.

## What it does

- Installs Google's official Android CLI for Linux x86-64.
- Uses Android CLI to install the Android Emulator, Platform Tools, and an Android 35 Google APIs system image.
- Uses `android emulator create` and `android emulator start` to create and launch a medium-phone AVD.
- Shows the emulator desktop through a noVNC web page.

The browser is only the remote display/control surface. Android itself runs on the Linux server.

## Hard host requirements

This route needs a **Linux x86-64 host with working KVM hardware acceleration** and permission to pass `/dev/kvm` into Docker. A normal shared Node.js web host cannot provide this.

The existing HOKAS instance has 256 MB RAM and no demonstrated KVM passthrough, so it is not a viable host for this container. Do not deploy this image there expecting it to work. A practical host needs several GB of RAM, multiple CPU cores, persistent disk for the SDK/system image, Docker, and KVM access.

This is not a Chromebook install. The Chromebook only opens the remote browser page.

## Build and run on a KVM-enabled Linux server

1. Install Docker Engine and the Docker Compose plugin.
2. Confirm that the host has `/dev/kvm` and that the account running Docker can use it.
3. From this directory, set a VNC password of at least 8 characters:

   ```sh
   export VNC_PASSWORD='use-a-long-unique-password'
   docker compose -f compose.yaml up --build -d
   ```

4. On the host itself, open `http://127.0.0.1:6080/vnc.html` and enter the VNC password.

The Compose file binds port 6080 to loopback only. For access from a Chromebook, place it behind a TLS reverse proxy with real user authentication. Do **not** expose unauthenticated VNC/noVNC directly to the public internet. VNC's password mechanism is not a substitute for HTTPS and a proper access-control layer.

The first launch downloads several large Android SDK components and can take a while. Persistent Docker volumes keep the SDK and AVD data between restarts.

## Useful Android CLI commands

Run these inside the container:

```sh
android -V
android info
android sdk list emulator
android emulator list
adb devices
```

To stop the AVD:

```sh
android emulator stop emulator-5554
```

## Fallback: Google's hosted physical devices

If no KVM-enabled host is available, Android CLI can reserve a real remote Android device through Google's Device Streaming service:

```sh
android auth login
android device remote projects
android device remote models --project=YOUR_PROJECT_ID
android device remote create DEVICE_CODENAME/API_LEVEL --project=YOUR_PROJECT_ID
```

The CLI then attaches the device to ADB. Google documents screen mirroring/control through `android device hub`. This is a physical test device, not a persistent virtual phone, and sessions are temporary. A Google Cloud project and the required permissions/APIs are needed. Usage consumes the project's no-cost quota first and can incur charges after that; check current quotas and billing before reserving anything.

Official references:
- Android CLI emulator commands: https://developer.android.com/tools/agents/android-cli/commands/emulator
- Android CLI SDK install: https://developer.android.com/tools/agents/android-cli/commands/sdk_install
- Android CLI remote devices: https://docs.cloud.google.com/developer-device-platform/device-streaming/android-remote-device
- Android Device Streaming quotas: https://firebase.google.com/docs/test-lab/usage-quotas-pricing

## Current status

This is deployment scaffolding, not a verified live emulator. It has not been run against a KVM-enabled host in this repository workflow. The existing Chromebook/HOKAS setup cannot validate the actual Android boot or browser streaming path. Treat the first KVM-host launch as an integration test.
