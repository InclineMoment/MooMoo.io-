import { Router } from "express";
import getServers from "../servers/index.js";

const router = Router();

router.get("/", (req, res) => {
    res.json(getServers(req.query.type));
});

export default router;