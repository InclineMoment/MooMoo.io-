const { Router } = require("express");
const path = require("node:path");
const getServers = require("../serverIndex");

const HOSTS = {
    "moomoo.io": "normal",
    "sandbox.moomoo.io": "sandbox",
    "dev.moomoo.io": "dev"
};

function getClientKey(req) {
    return `${req.socket.remoteAddress}|${req.headers["user-agent"] || ""}`;
}

function createApiRouter(publicDir) {
    const router = Router();

    router.get("/", (req, res) => {
        let query = req.originalUrl.includes("?")
            ? req.originalUrl.slice(req.originalUrl.indexOf("?") + 1)
            : "";

        const nestedIndex = query.indexOf("/?");

        if (nestedIndex !== -1) {
            const mode = query.slice(0, nestedIndex).replace(/^=/, "");
            const extra = new URLSearchParams(query.slice(nestedIndex + 2));
            const params = new URLSearchParams();

            params.set("", mode);

            for (const [key, value] of extra) {
                params.set(key, value);
            }

            query = params.toString();
        }

        const params = new URLSearchParams(query);
        const target = params.get("") || "moomoo.io";

        const slash = target.indexOf("/");
        const host = slash === -1 ? target : target.slice(0, slash);
        const sub = slash === -1 ? "" : target.slice(slash + 1);

        const type = HOSTS[host];

        if (!type) {
            return res.status(404).type("text").send(`Unknown api host: ${host}`);
        }

        // Remember the mode for subsequent root navigation.
        if (!req.app.locals.mooModes) {
            req.app.locals.mooModes = new Map();
        }

        req.app.locals.mooModes.set(getClientKey(req), host);

        res.cookie("mooMode", host, {
            path: "/",
            maxAge: 30 * 24 * 60 * 60 * 1000,
            sameSite: "lax",
            secure: req.secure,
            httpOnly: true
        });

        // Normalize nested URLs.
        if (nestedIndex !== -1) {
            return res.redirect(302, `${req.baseUrl}?${query}`);
        }

        if (sub === "servers") {
            return res.json(getServers(type));
        }

        if (sub === "") {
            return res.sendFile(path.join(publicDir, "index.html"));
        }

        return res.status(404).type("text").send("Not Found");
    });

    return router;
}

module.exports = createApiRouter;