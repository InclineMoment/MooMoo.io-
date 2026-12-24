import { createHash } from "node:crypto";
import { Router } from "express";
import { generateChallenge, validateChallenge } from "capjs-core";

const SECRET = process.env.gcaptchaKey;
if (!SECRET || Buffer.byteLength(SECRET) < 16) {
  throw new Error("Missing or invalid CAP_SECRET.");
}
const TOKEN_TTL = 5 * 60 * 1000;
const spent = new Map();
const tokens = new Map();

setInterval(() => {
  const now = Date.now();
  for (const map of [spent, tokens]) {
    for (const [key, expires] of map) if (expires <= now) map.delete(key);
  }
}, 60_000).unref();

const router = Router();
router.post("/challenge", async (req, res) => {
  try {
    const challenge = await generateChallenge(SECRET, {
      instrumentation: true
    });

    res.set("Cache-Control", "no-store");
    res.json(challenge);
  } catch (error) {
    console.error("[CAPTCHA] Challenge generation failed:", error);

    res.status(500).json({
      success: false,
      error: "Challenge generation failed."
    });
  }
});
router.post("/redeem", async (req, res) => {
  const result = await validateChallenge(SECRET, req.body, {
    tokenTtlMs: TOKEN_TTL,
    consumeNonce(signature, ttl) {
      if (spent.has(signature)) return false;
      spent.set(signature, Date.now() + ttl);
      return true;
    }
  });
  if (!result.success) return res.status(400).json(result);
  tokens.set(result.tokenKey, result.expires);
  res.json({ success: true, token: result.token, expires: result.expires });
});

export function useToken(token) {
  const raw = String(token).replace(/^re:/, "");
  const [id, secret] = raw.split(":");
  if (!id || !secret) return false;
  const key = `${id}:${createHash("sha256").update(secret).digest("hex")}`;
  const expires = tokens.get(key);
  tokens.delete(key);
  return expires > Date.now();
}

export default router;
