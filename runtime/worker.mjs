import { connect } from "cloudflare:sockets";

const PAGE_ORIGIN = "https://mhskibiliuser.github.io";
const PAGE_PREFIX = "/Wasmdroid_byMH";
const RELEASE_ORIGIN = "https://github.com/Aditya1404Sal/wasmdroid/releases/download/v0.0.1/";
const IMAGE_NAME = "android-25b3694716302df8.erofs";
const SNAPSHOTS = new Set([
  "set-1080-4cpus-data.kwsparse.gz",
  "set-1080-4cpus-home.kwsnap.gz",
  "set-1080-8cpus-data.kwsparse.gz",
  "set-1080-8cpus-home.kwsnap.gz",
  "set-1440-4cpus-data.kwsparse.gz",
  "set-1440-4cpus-home.kwsnap.gz",
  "set-1440-8cpus-data.kwsparse.gz",
  "set-1440-8cpus-home.kwsnap.gz",
]);

const ISOLATION = {
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Embedder-Policy": "require-corp",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Wasmdroid": "1",
};

const CREDIT = 128;
const MAX_STREAMS = 5;
const VOLUNTARY = 0x02;
const NETWORK_ERROR = 0x03;
const INVALID = 0x41;
const UNREACHABLE = 0x42;
const BLOCKED = 0x48;

function packet(type, id, payload = new Uint8Array()) {
  const out = new Uint8Array(5 + payload.length);
  out[0] = type;
  new DataView(out.buffer).setUint32(1, id, true);
  out.set(payload, 5);
  return out;
}

function isPrivateLiteral(host) {
  const h = host.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local")) return true;
  if (/^(10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return true;
  if (h === "::1" || h === "::" || h.startsWith("fc") || h.startsWith("fd") || h.startsWith("fe80:")) return true;
  return false;
}

function isolated(response, extra = {}) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(ISOLATION)) headers.set(key, value);
  for (const [key, value] of Object.entries(extra)) headers.set(key, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function proxyAsset(request, filename) {
  const target = new URL(encodeURIComponent(filename), RELEASE_ORIGIN);
  const headers = new Headers();
  for (const name of ["range", "if-range", "if-none-match", "if-modified-since"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const upstream = await fetch(target, {
    method: request.method,
    headers,
    redirect: "follow",
  });
  return isolated(upstream, {
    "Cache-Control": "public, max-age=31536000, immutable",
    "Accept-Ranges": upstream.headers.get("Accept-Ranges") || "bytes",
    "Content-Type": "application/octet-stream",
  });
}

async function proxyPage(request, url) {
  const path = url.pathname === "/" ? "/index.html" : url.pathname;
  const target = new URL(PAGE_PREFIX + path + url.search, PAGE_ORIGIN);
  const headers = new Headers();
  for (const name of ["range", "if-range", "if-none-match", "if-modified-since"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const upstream = await fetch(target, {
    method: request.method,
    headers,
    redirect: "follow",
  });
  return isolated(upstream, {
    "Cache-Control": path.endsWith(".html") || path === "/releases.json" ? "no-cache" : "public, max-age=3600",
  });
}

function wispResponse(request) {
  const origin = request.headers.get("Origin");
  if (origin !== new URL(request.url).origin) {
    return new Response("Forbidden", { status: 403, headers: ISOLATION });
  }
  if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
    return new Response("WebSocket required", { status: 426, headers: ISOLATION });
  }

  const pair = new WebSocketPair();
  const client = pair[0];
  const server = pair[1];
  server.accept();
  server.binaryType = "arraybuffer";

  const streams = new Map();
  let ended = false;

  const send = (bytes) => {
    if (!ended && server.readyState === 1) {
      try {
        server.send(bytes);
      } catch {
        endAll();
      }
    }
  };

  const closeStream = (id, reason) => {
    const state = streams.get(id);
    if (!state) return;
    streams.delete(id);
    state.socket.close().catch(() => {});
    send(packet(0x04, id, Uint8Array.of(reason)));
  };

  const endAll = () => {
    if (ended) return;
    ended = true;
    for (const state of streams.values()) state.socket.close().catch(() => {});
    streams.clear();
    try { server.close(); } catch {}
  };

  const openStream = async (id, message) => {
    if (message.length < 9 || id === 0 || streams.has(id)) {
      send(packet(0x04, id, Uint8Array.of(INVALID)));
      return;
    }
    const type = message[5];
    const port = message[6] | (message[7] << 8);
    const host = new TextDecoder().decode(message.subarray(8)).trim();
    if (type !== 0x01 || !host || host.length > 253 || isPrivateLiteral(host) || ![80, 443].includes(port)) {
      send(packet(0x04, id, Uint8Array.of(BLOCKED)));
      return;
    }
    if (streams.size >= MAX_STREAMS) {
      send(packet(0x04, id, Uint8Array.of(UNREACHABLE)));
      return;
    }

    let socket;
    try {
      socket = connect({ hostname: host, port }, { secureTransport: "off", allowHalfOpen: true });
    } catch {
      send(packet(0x04, id, Uint8Array.of(UNREACHABLE)));
      return;
    }

    const state = { socket, writer: null, opened: false, used: 0, queued: [] };
    streams.set(id, state);
    try {
      await socket.opened;
      if (ended || streams.get(id) !== state) {
        socket.close().catch(() => {});
        return;
      }
      state.opened = true;
      state.writer = socket.writable.getWriter();
      for (const bytes of state.queued.splice(0)) await state.writer.write(bytes);

      const reader = socket.readable.getReader();
      (async () => {
        try {
          while (!ended && streams.get(id) === state) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value?.byteLength) send(packet(0x02, id, value));
          }
          if (streams.get(id) === state) closeStream(id, VOLUNTARY);
        } catch {
          if (streams.get(id) === state) closeStream(id, NETWORK_ERROR);
        } finally {
          reader.releaseLock();
        }
      })();
    } catch {
      if (streams.get(id) === state) closeStream(id, UNREACHABLE);
    }
  };

  const onMessage = async (event) => {
    let message;
    if (event.data instanceof ArrayBuffer) message = new Uint8Array(event.data);
    else if (ArrayBuffer.isView(event.data)) message = new Uint8Array(event.data.buffer, event.data.byteOffset, event.data.byteLength);
    else if (event.data instanceof Blob) message = new Uint8Array(await event.data.arrayBuffer());
    else return;
    if (message.length < 5) return;

    const view = new DataView(message.buffer, message.byteOffset, message.byteLength);
    const type = message[0];
    const id = view.getUint32(1, true);

    if (type === 0x01) {
      await openStream(id, message);
      return;
    }

    const state = streams.get(id);
    if (!state) return;

    if (type === 0x02) {
      const bytes = message.subarray(5);
      try {
        if (state.opened) await state.writer.write(bytes);
        else state.queued.push(bytes.slice());
      } catch {
        closeStream(id, NETWORK_ERROR);
        return;
      }
      if (++state.used >= CREDIT / 2) {
        state.used = 0;
        send(packet(0x03, id, Uint8Array.of(CREDIT & 255, CREDIT >> 8, 0, 0)));
      }
    } else if (type === 0x04) {
      closeStream(id, VOLUNTARY);
    }
  };

  server.addEventListener("message", (event) => { void onMessage(event); });
  server.addEventListener("close", endAll);
  server.addEventListener("error", endAll);
  send(packet(0x03, 0, Uint8Array.of(CREDIT & 255, CREDIT >> 8, 0, 0)));

  return new Response(null, { status: 101, webSocket: client, headers: ISOLATION });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/healthz") {
      return new Response("ok\n", { headers: { ...ISOLATION, "Content-Type": "text/plain; charset=utf-8" } });
    }
    if (url.pathname === "/wisp/") {
      if (request.method !== "GET") return new Response("GET only", { status: 405, headers: ISOLATION });
      return wispResponse(request);
    }
    if (url.pathname === "/session" && request.method === "POST") {
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...ISOLATION, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }
    if (!["GET", "HEAD"].includes(request.method)) {
      return new Response("Method not allowed", { status: 405, headers: ISOLATION });
    }

    const imageMatch = /^\/files\/distros\/(android-[0-9a-f]{16}\.erofs)$/.exec(url.pathname);
    if (imageMatch && imageMatch[1] === IMAGE_NAME) return proxyAsset(request, IMAGE_NAME);

    if (url.pathname.startsWith("/lineage/v6/") && !url.pathname.endsWith(".json")) {
      const filename = url.pathname.split("/").pop();
      if (SNAPSHOTS.has(filename)) return proxyAsset(request, filename);
    }

    try {
      return await proxyPage(request, url);
    } catch {
      return new Response("Runtime asset could not be fetched", {
        status: 502,
        headers: { ...ISOLATION, "Content-Type": "text/plain; charset=utf-8" },
      });
    }
  },
};
