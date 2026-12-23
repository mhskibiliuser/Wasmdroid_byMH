FROM --platform=linux/amd64 ubuntu:24.04

ENV DEBIAN_FRONTEND=noninteractive \
    ANDROID_HOME=/opt/android-sdk \
    ANDROID_SDK_ROOT=/opt/android-sdk \
    DISPLAY=:0 \
    PATH=/root/.local/bin:/opt/android-sdk/platform-tools:/opt/android-sdk/emulator:${PATH}

RUN apt-get update && apt-get install -y --no-install-recommends \
    bash ca-certificates curl openjdk-17-jre-headless \
    xvfb x11vnc novnc websockify \
    libasound2t64 libpulse0 libnss3 libx11-6 libxcomposite1 libxcursor1 \
    libxi6 libxtst6 libxrandr2 libxdamage1 libxfixes3 libxrender1 \
    libxkbcommon0 libgbm1 libdrm2 libgl1 libglu1-mesa \
    && rm -rf /var/lib/apt/lists/*

RUN mkdir -p "${ANDROID_HOME}" /opt/runner
RUN curl -fsSL https://dl.google.com/android/cli/latest/linux_x86_64/install.sh | bash

WORKDIR /opt/runner
COPY start.sh /opt/runner/start.sh
RUN chmod +x /opt/runner/start.sh

EXPOSE 6080
ENTRYPOINT ["/opt/runner/start.sh"]
