import { Router } from "express";
import crypto from "node:crypto";
const router = Router();
const SECRET = process.env.ALTCHA_SECRET ?? "dev-secret";
const MAX_NUMBER = 500000;
const hmac = (challenge) => crypto.createHmac("sha256", SECRET).update(challenge).digest("hex");
router.get("/", (req, res) => {
    const salt = `${crypto.randomBytes(12).toString("hex")}?expires=${Math.floor(Date.now() / 1000) + 3600}`;
    const answer = crypto.randomInt(0, MAX_NUMBER);
    const challenge = crypto.createHash("sha256").update(salt + answer).digest("hex");

    res.json({
        algorithm: "SHA-256",
        challenge,
        maxnumber: MAX_NUMBER,
        salt,
        signature: hmac(challenge)
    });
});
router.post("/", (req, res) => {
    let data;
    try {
        data = JSON.parse(Buffer.from(req.body.payload, "base64").toString("utf8"));
    } catch {
        return res.status(400).json({ verified: false, error: "Bad payload" });
    }

    const { challenge, salt, signature, number } = data;
    if (!challenge || !salt || !signature || typeof number !== "number") {
        return res.status(400).json({ verified: false, error: "Missing fields" });
    }

    if (hmac(challenge) !== signature) {
        return res.status(400).json({ verified: false, error: "Invalid signature" });
    }

    const exp = salt.match(/expires=(\d+)/);
    if (exp && Date.now() / 1000 > parseInt(exp[1])) {
        return res.status(400).json({ verified: false, error: "Challenge expired" });
    }

    const check = crypto.createHash("sha256").update(salt + number).digest("hex");
    if (check !== challenge) {
        return res.status(400).json({ verified: false, error: "Wrong answer" });
    }

    res.json({ verified: true, payload: req.body.payload });
});

export default router;