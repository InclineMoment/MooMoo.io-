const path = require("node:path");
const {
  createServer
} = require("node:https");
const {
  readFileSync
} = require("node:fs");
const {
  CERT_DIR,
  HOST,
  PORT,
  PUBLIC_DIR,
  ROOT
} = require("./src/config.js");
const {
  log,
  color
} = require("./src/logger.js");
const createApp = require("./src/https/app.js");
const app = createApp();
const server = createServer({
  key: readFileSync(path.join(CERT_DIR, "localhost-key.pem")),
  cert: readFileSync(path.join(CERT_DIR, "localhost-cert.pem"))
}, app);
require("./src/net/upgrade.js")(server);
function banner() {
  const row = (k, v) => `  ${color.dim(k.padEnd(8))} ${v}`;
  const line = color.dim("  " + "─".repeat(46));
  console.log(["", `  ${color.bold("MooMoo server")}`, line, row("Local", color.cyan(`https://${HOST}:${PORT}`)), row("Static", path.relative(ROOT, PUBLIC_DIR)), line, ""].join("\n"));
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