import crypto from "node:crypto";
import express from "express";
import path from "node:path";
import serveIndex from "serve-index";
import { createServer } from "node:https";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";
import createApiRouter from "./src/Api/Api.js";
import AltchaChallenge from "./src/Api/AltchaChallenge.js";
import ServersRouter from "./src/Api/Servers.js";
import getServers from "./src/servers/index.js";
import { game } from "./src/moomoo/server.js";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "client", "public");
const PORT = Number(process.env.PORT ?? 8080);
const HOST = process.env.HOST ?? "127.0.0.1";
const log = msg => {
  console.log(`${new Date().toISOString().slice(11, 19)} ${msg}`);
};
const app = express();
app.disable("x-powered-by");
const API_TYPES = {
  "moomoo.io": "normal",
  "sandbox.moomoo.io": "sandbox",
  "dev.moomoo.io": "dev"
};
const gameInstances = new Map();
const fullServers = new Map();
app.locals.gameInstances = gameInstances;
app.locals.fullServers = fullServers;
function registerGame(mode, serverConfig, gameInstance) {
  const serverId = `${mode}:${serverConfig.region}:${serverConfig.name}`;
  gameInstances.set(serverId, gameInstance);
  log(`Registered ${serverId}`);
}
for (const mode of Object.values(API_TYPES)) {
  for (const serverConfig of getServers(mode)) {
    const playerCount = Number(serverConfig.playerCount ?? 0);
    const maxPlayers = Number(serverConfig.playerCapacity ?? 40);
    const serverId = `${mode}:${serverConfig.region}:${serverConfig.name}`;
    serverConfig.playerCount = playerCount;
    if (playerCount >= maxPlayers) {
      fullServers.set(serverId, {
        count: playerCount,
        maxPlayers
      });
      continue;
    }
    registerGame(mode, serverConfig, new game(mode, serverConfig));
  }
}
app.use((req, res, next) => {
  const prefix = "/api?=";
  if (!req.originalUrl.startsWith(prefix)) {
    return next();
  }
  const request = req.originalUrl.slice(prefix.length);
  const queryIndex = request.indexOf("?");
  const route = queryIndex === -1 ? request : request.slice(0, queryIndex);
  const query = queryIndex === -1 ? "" : request.slice(queryIndex + 1);
  const slashIndex = route.indexOf("/");
  const apiTarget = slashIndex === -1 ? route : route.slice(0, slashIndex);
  const apiPath = slashIndex === -1 ? "/" : route.slice(slashIndex);
  const type = API_TYPES[apiTarget];
  if (!type) {
    return res.status(400).json({
      error: "Invalid API target",
      target: apiTarget
    });
  }
  const params = new URLSearchParams(query);
  if (apiPath === "/") {
    params.set("", apiTarget);
    return res.redirect(302, `/?${params.toString()}`);
  };
  params.set("type", type);
  const search = params.toString();
  if (apiPath === "/servers" || apiPath.startsWith("/servers/")) {
    req.url = `${apiPath}?${search}`;
  } else {
    req.url = `/api${apiPath}?${search}`;
  }
  next();
});
app.use(express.json());
app.use("/verify", (req, res, next) => {
  const start = Date.now();
  log(`${req.method} /verify requested from ${req.ip}`);
  res.once("finish", () => {
    log(`${req.method} /verify responded ${res.statusCode} (${Date.now() - start}ms)`);
  });
  next();
}, AltchaChallenge);
const HMAC_KEY = process.env.ALTCHA_SECRET ?? "dev-secret";
const MAX_NUMBER = 500000;
function tokenIsValid(token) {
  const reject = reason => {
    log(`/verify Token rejected: ${reason}`);
    return false;
  };
  if (!token || !token.startsWith("alt:")) {
    return reject("Invalid token format");
  }
  let data;
  try {
    data = JSON.parse(Buffer.from(token.slice(4), "base64").toString("utf8"));
  } catch {
    return reject("Invalid payload");
  }
  if (!data || typeof data !== "object") {
    return reject("Invalid payload");
  }
  const {
    algorithm,
    challenge,
    salt,
    signature,
    number
  } = data;
  if (algorithm !== "SHA-256" || typeof challenge !== "string" || typeof salt !== "string" || typeof signature !== "string" || !Number.isSafeInteger(number) || number < 0 || number >= MAX_NUMBER) {
    return reject("Invalid payload fields");
  }
  const expiration = salt.match(/expires=(\d+)/);
  if (!expiration) {
    return reject("Missing expiration");
  }
  if (Date.now() / 1000 >= Number(expiration[1])) {
    return reject("Challenge expired");
  }
  if (!/^[a-f0-9]{64}$/i.test(challenge) || !/^[a-f0-9]{64}$/i.test(signature)) {
    return reject("Invalid hash format");
  }
  const expectedSignature = crypto.createHmac("sha256", HMAC_KEY).update(challenge).digest("hex");
  if (!crypto.timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(expectedSignature, "hex"))) {
    return reject("Invalid signature");
  }
  const expectedChallenge = crypto.createHash("sha256").update(salt + number).digest("hex");
  if (!crypto.timingSafeEqual(Buffer.from(challenge, "hex"), Buffer.from(expectedChallenge, "hex"))) {
    return reject("Wrong answer");
  }
  return true;
}
app.get("/servers/ping", (req, res) => {
  if (!req.query.t) {
    return res.status(400).send("Missing server key");
  }
  res.set("Cache-Control", "no-store");
  res.type("text").send("ok");
});
app.use("/servers", ServersRouter);
app.use("/api", createApiRouter(PUBLIC_DIR));
app.use(express.static(PUBLIC_DIR, {
  index: "index.html",
  dotfiles: "ignore",
  fallthrough: true
}));
app.use("/img", serveIndex(path.join(PUBLIC_DIR, "img"), {
  icons: true,
  view: "details",
  filter: (filename, index, files, dir) => {
    if (path.resolve(dir) !== path.resolve(PUBLIC_DIR, "img")) {
      return true;
    }
    return ["weapons", "icons", "promotion", "pwa-icon192x192.png"].includes(filename.toLowerCase());
  }
}));
app.use((req, res) => {
  res.status(404).type("text").send("Not Found");
});
const server = createServer({
  key: readFileSync(path.join(ROOT, "certs", "localhost-key.pem")),
  cert: readFileSync(path.join(ROOT, "certs", "localhost-cert.pem"))
}, app);
const wss = new WebSocketServer({
  noServer: true,
  maxPayload: 16384
});
server.on("upgrade", async (req, socket, head) => {
  try {
    const url = new URL(req.url, "https://localhost");
    if (url.pathname !== "/") {
      socket.destroy();
      return;
    }
    const apiTarget = url.searchParams.get("");
    const mode = API_TYPES[apiTarget];
    const serverId = url.searchParams.get("server");
    const token = url.searchParams.get("token");
    if (!mode || !serverId) {
      socket.write("HTTP/1.1 400 Bad Request\r\n\r\n");
      socket.destroy();
      return;
    }
    if (!tokenIsValid(token)) {
      log(`/verify Token rejected for ${mode}/${serverId}`);
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }
    log(`/verify Token accepted for ${mode}/${serverId}`);
    if (socket.destroyed) {
      return;
    }
    const separator = serverId.indexOf(":");
    if (separator === -1) {
      socket.write("HTTP/1.1 400 Bad Request\r\n\r\n");
      socket.destroy();
      return;
    }
    const region = serverId.slice(0, separator);
    const name = serverId.slice(separator + 1);
    const servers = getServers(mode);
    const serverConfig = servers.find(server => server.region === region && server.name === name);
    if (!serverConfig) {
      log(`[WS] Unknown server: ${mode}/${serverId}`);
      socket.write("HTTP/1.1 404 Not Found\r\n\r\n");
      socket.destroy();
      return;
    }
    const serverKey = `${mode}:${region}:${name}`;
    const full = fullServers.get(serverKey);
    if (full) {
      log(`Rejected full server: ${serverKey} (${full.count}/${full.maxPlayers})`);
      socket.write("HTTP/1.1 503 Service Unavailable\r\n\r\n");
      socket.destroy();
      return;
    }
    const gameInstance = gameInstances.get(serverKey);
    if (!gameInstance) {
      log(`Game instance unavailable: ${serverKey}`);
      socket.write("HTTP/1.1 503 Service Unavailable\r\n\r\n");
      socket.destroy();
      return;
    };
    const addr = req.socket.remoteAddress ?? "unknown";
    const rejection = gameInstance.canConnect(addr);
    if (rejection) {
      const status = rejection === "ip-limit" ? "429 Too Many Requests" : "503 Service Unavailable";
      log(`Rejected ${addr}: ${rejection} (${serverKey})`);
      socket.write(`HTTP/1.1 ${status}\r\n\r\n`);
      socket.destroy();
      return;
    }
    wss.handleUpgrade(req, socket, head, ws => {
      wss.emit("connection", ws, req, {
        mode,
        server: serverConfig,
        game: gameInstance,
        token
      });
    });
  } catch (error) {
    if (!socket.destroyed) {
      socket.write("HTTP/1.1 500 Internal Server Error\r\n\r\n");
      socket.destroy();
    }
  }
});
wss.on("connection", (ws, req, context) => {
  const {
    mode,
    server,
    game
  } = context;
  const addr = req.socket.remoteAddress ?? "unknown";
  const id = game.connect(ws, addr);
  if (id === null) {
    log(`Connection rejected ${addr}`);
    ws.close(1008, "Connection rejected");
    return;
  }
  log(`User connected sid=${id} server=${server.region}:${server.name} mode=${mode} count=${game.count}/${game.maxPlayers} ip=${addr}`);
});
server.listen(PORT, HOST, () => {
  log(`Website running at https://${HOST}:${PORT}`);
  log(`Serving files from: ${PUBLIC_DIR}`);
  log(`Available modes: ${Object.keys(API_TYPES).join(", ")}`);
});