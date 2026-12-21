import crypto from "node:crypto";
import { ALTCHA } from "../core/config.js";
import { log } from "../core/logger.js";

const HEX64 = /^[a-f0-9]{64}$/i;
const used = new Map();

if (ALTCHA.singleUse) {
  setInterval(() => {
    const now = Date.now() / 1000;
    for (const [sig, exp] of used) if (exp <= now) used.delete(sig);
  }, 60_000).unref();
}

const safeEqualHex = (a, b) =>
  crypto.timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));

export function verifyToken(token) {
  const reject = reason => {
    log.limited("warn", "auth", `token:${reason}`, `token rejected: ${reason}`);
    return null;
  };

  if (!token || !token.startsWith("alt:")) return reject("Invalid token format");

  let data;
  try {
    data = JSON.parse(Buffer.from(token.slice(4), "base64").toString("utf8"));
  } catch {
    return reject("Invalid payload");
  }
  if (!data || typeof data !== "object") return reject("Invalid payload");

  const { algorithm, challenge, salt, signature, number } = data;
  if (
    algorithm !== "SHA-256" ||
    typeof challenge !== "string" ||
    typeof salt !== "string" ||
    typeof signature !== "string" ||
    !Number.isSafeInteger(number) ||
    number < 0 ||
    number >= ALTCHA.maxNumber
  ) return reject("Invalid payload fields");

  const exp = salt.match(/expires=(\d+)/);
  if (!exp) return reject("Missing expiration");
  const expires = Number(exp[1]);
  if (Date.now() / 1000 >= expires) return reject("Challenge expired");

  if (!HEX64.test(challenge) || !HEX64.test(signature)) return reject("Invalid hash format");

  const expectedSig = crypto.createHmac("sha256", ALTCHA.hmacKey).update(challenge).digest("hex");
  if (!safeEqualHex(signature, expectedSig)) return reject("Invalid signature");

  const expectedChallenge = crypto.createHash("sha256").update(salt + number).digest("hex");
  if (!safeEqualHex(challenge, expectedChallenge)) return reject("Wrong answer");

  if (ALTCHA.singleUse && used.has(signature)) return reject("Token already used");
  return { signature, expires };
}

export function consumeToken(info) {
  if (!ALTCHA.singleUse) return true;
  if (used.has(info.signature)) return false;
  used.set(info.signature, info.expires);
  return true;
}
