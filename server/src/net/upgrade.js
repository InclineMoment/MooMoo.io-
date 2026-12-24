const { WebSocketServer } = require("ws");
const { useToken } = require("../auth/captcha.js");
const { log } = require("../logger.js");
const { findGame, updateCount } = require("./registry.js");

const MODES = new Set([
  "moomoo.io",
  "sandbox.moomoo.io",
  "dev.moomoo.io"
]);

function getCookie(req, name) {
  const cookies = (req.headers.cookie || "").split(";");

  for (const cookie of cookies) {
    const index = cookie.indexOf("=");

    if (index === -1) continue;

    const key = cookie.slice(0, index).trim();

    if (key === name) {
      return decodeURIComponent(cookie.slice(index + 1).trim());
    }
  }

  return null;
}

function attachWebSocket(server) {
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: 16384
  });

  const reject = (socket, status, message) => {
    const body = message || status;

    socket.end(
      `HTTP/1.1 ${status}\r\n` +
      `Connection: close\r\n` +
      `Content-Length: ${Buffer.byteLength(body)}\r\n` +
      `\r\n${body}`
    );
  };

  server.on("upgrade", (req, socket, head) => {
    socket.on("error", () => socket.destroy());

    let url;

    try {
      url = new URL(req.url, "https://localhost");
    } catch {
      return socket.destroy();
    }

    if (url.pathname !== "/") {
      return reject(socket, "404 Not Found");
    }

    const queryMode = url.searchParams.get("");
    const cookieMode = getCookie(req, "mooMode");

    // Prefer an explicitly selected non-default mode.
    // Otherwise recover the mode saved by the API route.
    const mode = MODES.has(queryMode) && queryMode !== "moomoo.io"
      ? queryMode
      : MODES.has(cookieMode)
        ? cookieMode
        : MODES.has(queryMode)
          ? queryMode
          : "moomoo.io";

    const serverId = url.searchParams.get("server");
    const token = url.searchParams.get("token");

    log.info(
      "ws",
      `mode=${mode} (query=${queryMode || "none"}, cookie=${cookieMode || "none"}), server=${serverId}`
    );

    if (!useToken(token)) {
      log.warn("ws", "rejected: invalid or expired CAPTCHA token");
      return reject(socket, "401 Unauthorized");
    }

    let target;

    try {
      target = findGame(mode, serverId);
    } catch (error) {
      log.error("ws", `game lookup failed: ${error.stack || error}`);
      return reject(socket, "500 Internal Server Error");
    }

    if (!target) {
      log.warn("ws", `rejected: game not found (mode=${mode}, server=${serverId})`);
      return reject(socket, "404 Not Found");
    }

    const addr = req.socket.remoteAddress;
    const reason = target.instance.canConnect(addr);

    if (reason) {
      log.warn("ws", `rejected: ${reason} (server=${serverId}, address=${addr})`);
      return reject(socket, "503 Service Unavailable");
    }

    wss.handleUpgrade(req, socket, head, ws => {
      ws.on("error", error => log.warn("ws", error.message));

      const id = target.instance.connect(ws, addr);

      if (id === null) {
        log.warn("ws", `connection failed after upgrade (server=${serverId})`);
        return ws.close(1013, "Unavailable");
      }

      ws.on("close", () => updateCount(target));

      updateCount(target);

      log.ok(
        "ws",
        `joined ${mode}:${serverId} (${target.instance.count} online)`
      );
    });
  });

  return wss;
}

module.exports = attachWebSocket;