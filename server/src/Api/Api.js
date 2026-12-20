import { Router } from "express";
import path from "node:path";
import getServers from "../servers/index.js";

const HOSTS = {
    "moomoo.io": "normal",
    "sandbox.moomoo.io": "sandbox",
    "dev.moomoo.io": "dev"
};

export default function createApiRouter(publicDir) {
    const router = Router();
    router.get("/", (req, res) => {
        const qIndex = req.originalUrl.indexOf("?");
        const query = qIndex === -1 ? "" : req.originalUrl.slice(qIndex + 1);
        const target = decodeURIComponent(query.split("&")[0]).replace(/^=/, "") || "moomoo.io";
        const slash = target.indexOf("/");
        const host = slash === -1 ? target : target.slice(0, slash);
        const sub = slash === -1 ? "" : target.slice(slash + 1);
        const type = HOSTS[host];
        if (!type) return res.status(404).type("text").send("Unknown api host");
        if (sub === "servers") return res.json(getServers(type));
        if (sub === "") return res.sendFile(path.join(publicDir, "index.html"));

        res.status(404).type("text").send("Not Found");
    });

    return router;
}