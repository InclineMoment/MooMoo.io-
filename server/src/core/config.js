import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

export const ROOT = path.resolve(here, "..", "..", "..");
export const PUBLIC_DIR = path.join(ROOT, "client", "public");
export const CERT_DIR = path.join(ROOT, "certs");

export const PORT = Number(process.env.PORT ?? 8080);
export const HOST = process.env.HOST ?? "127.0.0.1";

export const API_TYPES = {
  "moomoo.io": "normal",
  "sandbox.moomoo.io": "sandbox",
  "dev.moomoo.io": "dev"
};

export const ALTCHA = {
  hmacKey: process.env.ALTCHA_SECRET ?? "dev-secret",
  maxNumber: 500000,
  singleUse: process.env.ALTCHA_SINGLE_USE !== "0"
};

export const WS_MAX_PAYLOAD = 16384;
