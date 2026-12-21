import { WebSocketServer } from "ws";
import { API_TYPES, WS_MAX_PAYLOAD } from "../core/config.js";
import { log } from "../core/logger.js";
import { verifyToken, consumeToken } from "../auth/altchaToken.js";
import { serverKey } from "../servers/registry.js";

const STATUS = {
  400: "400 Bad Request",
  401: "401 Unauthorized",
  404: "404 Not Found",
  429: "429 Too Many Requests",
  500: "500 Internal Server Error",
  503: "503 Service Unavailable"
};

function reject(socket, code, key, msg) {
  if (msg) log.limited("warn", "ws", `ws:${key}`, msg);
  if (socket.destroyed) return;
  socket.write(`HTTP/1.1 ${STATUS[code]}\r\n\r\n`);
  socket.destroy();
}

export function attachWebSocket(httpsServer, registry) {
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: WS_MAX_PAYLOAD,
    perMessageDeflate: false
  });

  httpsServer.on("upgrade", (req, socket, head) => {
    try {
      const url = new URL(req.url, "https://localhost");
      if (url.pathname !== "/") return socket.destroy();

      const mode = API_TYPES[url.searchParams.get("")];
      const serverId = url.searchParams.get("server");
      const token = url.searchParams.get("token");
      if (!mode || !serverId) return reject(socket, 400, "params", "rejected: missing mode or server");

      const sep = serverId.indexOf(":");
      if (sep === -1) return reject(socket, 400, "serverid", `rejected: bad server id "${serverId}"`);

      const tokenInfo = verifyToken(token);
      if (!tokenInfo) return reject(socket, 401, "token");

      const region = serverId.slice(0, sep);
      const name = serverId.slice(sep + 1);
      const key = serverKey(mode, region, name);

      if (!registry.configs.has(key)) return reject(socket, 404, `unknown:${key}`, `rejected: unknown server ${key}`);

      const full = registry.fullServers.get(key);
      if (full) return reject(socket, 503, `full:${key}`, `rejected: ${key} is full (${full.count}/${full.maxPlayers})`);

      const gameInstance = registry.gameInstances.get(key);
      if (!gameInstance) return reject(socket, 503, `down:${key}`, `rejected: ${key} unavailable`);

      const addr = req.socket.remoteAddress ?? "unknown";
      const why = gameInstance.canConnect(addr);
      if (why) {
        return reject(
          socket,
          why === "ip-limit" ? 429 : 503,
          `${why}:${key}`,
          `rejected ${addr}: ${why === "ip-limit" ? "too many connections from this IP" : "server full"} (${key})`
        );
      }

      if (!consumeToken(tokenInfo)) return reject(socket, 401, "token-used", "rejected: token already used");

      socket.setNoDelay(true);

      wss.handleUpgrade(req, socket, head, ws => {
        wss.emit("connection", ws, req, { mode, server: registry.configs.get(key), game: gameInstance });
      });
    } catch (error) {
      reject(socket, 500, "upgrade-error", `upgrade failed: ${error?.message ?? error}`);
    }
  });

  wss.on("connection", (ws, req, { mode, server, game }) => {
    const addr = req.socket.remoteAddress ?? "unknown";
    const id = game.connect(ws, addr);
    if (id === null) {
      log.limited("warn", "ws", "ws:conn-rejected", `connection rejected ${addr}`);
      ws.close(1008, "Connection rejected");
      return;
    }
    log.info("game", `+ sid=${ws.sid} ${mode}:${server.region}:${server.name} ${game.count}/${game.maxPlayers} ${addr}`);
  });

  return wss;
}
