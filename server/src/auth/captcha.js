const { createHash } = require("node:crypto");
const express = require("express");

const capCore = import("capjs-core"); // ESM-only package
const SECRET = process.env.gcaptchaKey;
const TOKEN_TTL = 5 * 60 * 1000;
if (!SECRET || SECRET.length < 16) throw new Error("Set gcaptchaKey (16+ characters) in .env");

const spent = new Map(); // solved challenges -> expiry
const tokens = new Map(); // hashed connect tokens -> expiry

setInterval(() => {
  const now = Date.now();
  for (const map of [spent, tokens]) {
    for (const [key, expires] of map) if (expires <= now) map.delete(key);
  }
}, 60_000).unref();

const router = express.Router();

router.post("/challenge", async (req, res) => {
  const { generateChallenge } = await capCore;
  res.json(await generateChallenge(SECRET));
});

router.post("/redeem", async (req, res) => {
  const { validateChallenge } = await capCore;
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

function useToken(token) {
  const [id, secret] = String(token).split(":");
  if (!id || !secret) return false;
  const key = `${id}:${createHash("sha256").update(secret).digest("hex")}`;
  const expires = tokens.get(key);
  tokens.delete(key); // single use
  return expires > Date.now();
}

module.exports = { router, useToken };