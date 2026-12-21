import express from "express";
import path from "node:path";
import serveIndex from "serve-index";
import createApiRouter from "../Api/Api.js";
import AltchaChallenge from "../Api/AltchaChallenge.js";
import ServersRouter from "../Api/Servers.js";
import apiRewrite from "./apiRewrite.js";
import { PUBLIC_DIR } from "../core/config.js";
import { log } from "../core/logger.js";

const IMG_ALLOWED = ["weapons", "icons", "promotion", "pwa-icon192x192.png"];

export default function createApp(registry) {
  const app = express();
  app.disable("x-powered-by");
  app.locals.gameInstances = registry.gameInstances;
  app.locals.fullServers = registry.fullServers;

  app.use(apiRewrite);
  app.use(express.json());

  app.use("/verify", (req, res, next) => {
    const start = Date.now();
    res.once("finish", () => {
      const ms = Date.now() - start;
      if (res.statusCode >= 400) log.warn("http", `${req.method} /verify ${res.statusCode} ${ms}ms`);
      else log.debug("http", `${req.method} /verify ${res.statusCode} ${ms}ms`);
    });
    next();
  }, AltchaChallenge);

  app.get("/servers/ping", (req, res) => {
    if (!req.query.t) return res.status(400).send("Missing server key");
    res.set("Cache-Control", "no-store");
    res.type("text").send("ok");
  });
  app.use("/servers", ServersRouter);
  app.use("/api", createApiRouter(PUBLIC_DIR));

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

  app.use("/img", serveIndex(path.join(PUBLIC_DIR, "img"), {
    icons: true,
    view: "details",
    filter: (filename, _i, _files, dir) =>
      path.resolve(dir) !== path.resolve(PUBLIC_DIR, "img") || IMG_ALLOWED.includes(filename.toLowerCase())
  }));

  app.use((req, res) => res.status(404).type("text").send("Not Found"));
  return app;
}
