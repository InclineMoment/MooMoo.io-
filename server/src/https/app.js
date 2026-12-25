const express = require("express");
const path = require("node:path");
const serveIndex = require("serve-index");

const { PUBLIC_DIR } = require("../config.js");
const { log } = require("../logger.js");
const createApiRouter = require("../api/api.js");

const IMG_ALLOWED = [
    "weapons",
    "icons",
    "promotion",
    "pwa-icon192x192.png"
];

const MODES = [
    "moomoo.io",
    "sandbox.moomoo.io",
    "dev.moomoo.io"
];

function getClientKey(req) {
    return `${req.socket.remoteAddress}|${req.headers["user-agent"] || ""}`;
}

function getCookie(req, name) {
    const cookies = (req.headers.cookie || "").split(";");

    for (const cookie of cookies) {
        const index = cookie.indexOf("=");

        if (index === -1) continue;

        if (cookie.slice(0, index).trim() === name) {
            return decodeURIComponent(cookie.slice(index + 1).trim());
        }
    }

    return null;
}

function getRefererMode(req) {
    try {
        const referer = req.get("referer");
        if (!referer) return null;

        const url = new URL(referer);
        const mode = url.searchParams.get("")?.split("/?")[0];

        return MODES.includes(mode) ? mode : null;
    } catch {
        return null;
    }
}

function createApp() {
    const app = express();

    app.disable("x-powered-by");
    app.use(express.json());

    // API
    app.use("/api", createApiRouter(PUBLIC_DIR));

    // API ping
    app.get("/api/ping", (req, res) => {
        res.type("text").send("ok");
    });

    // Preserve the selected game mode on root navigation.
    app.get("/", (req, res, next) => {
        const serverId = String(req.query.server || "");

        if (!/^[a-zA-Z0-9_-]+:\d+:\d+$/.test(serverId)) {
            return next();
        }

        const rememberedMode = app.locals.mooModes?.get(getClientKey(req));
        const cookieMode = getCookie(req, "mooMode");
        const refererMode = getRefererMode(req);

        const mode = [
            refererMode,
            rememberedMode,
            cookieMode,
            req.query[""]
        ].find(value => MODES.includes(value)) || "moomoo.io";

        const params = new URLSearchParams();
        params.set("", mode);
        params.set("server", serverId);

        const destination = `/api?${params.toString()}`;

        log.info("api", `root redirect: ${mode} -> ${serverId}`);

        res.redirect(302, destination);
    });

    // CAPTCHA
    app.use("/cap", require("../auth/captcha.js").router);

    // Server data
    app.get("/serverData", (req, res) => {
        res.json(require("../servers.json"));
    });

    // Static files
    app.use(express.static(PUBLIC_DIR, {
        index: "index.html",
        dotfiles: "ignore",
        fallthrough: true,
        setHeaders(res, file) {
            if (file.includes(`${path.sep}assets${path.sep}`)) {
                res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
            } else if (file.endsWith(".html")) {
                res.setHeader("Cache-Control", "no-cache");
            }
        }
    }));

    // Image directory
    app.use("/img", serveIndex(path.join(PUBLIC_DIR, "img"), {
        icons: true,
        view: "details",
        filter: (filename, _i, _files, dir) =>
            path.resolve(dir) !== path.resolve(PUBLIC_DIR, "img") ||
            IMG_ALLOWED.includes(filename.toLowerCase())
    }));

    // 404
    app.use((req, res) => {
        res.status(404).type("text").send("Not Found");
    });

    return app;
}

module.exports = createApp;