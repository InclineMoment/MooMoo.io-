import path from "node:path";
import { createServer } from "node:https";
import { readFileSync } from "node:fs";
import { CERT_DIR, HOST, PORT, PUBLIC_DIR, ROOT } from "./src/core/config.js";
import { log, color } from "./src/core/logger.js";
import { createRegistry } from "./src/servers/registry.js";
import createApp from "./src/http/app.js";
import { attachWebSocket } from "./src/net/upgrade.js";

const registry = createRegistry();
const app = createApp(registry);

const server = createServer({
  key: readFileSync(path.join(CERT_DIR, "localhost-key.pem")),
  cert: readFileSync(path.join(CERT_DIR, "localhost-cert.pem"))
}, app);

attachWebSocket(server, registry);

function banner() {
  const { online, full, byMode } = registry.stats;
  const modes = Object.entries(byMode).map(([m, n]) => `${m} ${n}`).join(" · ");
  const row = (k, v) => `  ${color.dim(k.padEnd(8))} ${v}`;
  const line = color.dim("  " + "─".repeat(46));
  console.log(["", `  ${color.bold("MooMoo server")}`, line,
    row("Local", color.cyan(`https://${HOST}:${PORT}`)),
    row("Servers", `${online} online${full ? `, ${full} full` : ""}  ${color.dim(`(${modes})`)}`),
    row("Static", path.relative(ROOT, PUBLIC_DIR)),
    line, ""].join("\n"));
}

server.on("error", error => {
  log.error("main", error.code === "EADDRINUSE" ? `port ${PORT} is already in use` : error.message);
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  banner();
  log.ok("main", "ready");
});

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => {
    log.info("main", `${sig} received, closing`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 2000).unref();
  });
}
