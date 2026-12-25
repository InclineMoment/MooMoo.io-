const path = require("node:path");
const ROOT = path.resolve(__dirname, "..", "..");
const PUBLIC_DIR = path.join(ROOT, "client", "public");
const CERT_DIR = path.join(ROOT, "certs");
const PORT = Number(process.env.PORT ?? 8080);
const HOST = process.env.HOST ?? "127.0.0.1";
const API_TYPES = {
  "moomoo.io": "normal",
  "sandbox.moomoo.io": "sandbox",
  "dev.moomoo.io": "dev"
};
const WS_MAX_PAYLOAD = 16384;
module.exports = {
  ROOT,
  PUBLIC_DIR,
  CERT_DIR,
  PORT,
  HOST,
  API_TYPES,
  WS_MAX_PAYLOAD
};