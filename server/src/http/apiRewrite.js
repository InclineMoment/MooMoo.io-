import { API_TYPES } from "../core/config.js";

export default function apiRewrite(req, res, next) {
  const prefix = "/api?=";
  if (!req.originalUrl.startsWith(prefix)) return next();

  const request = req.originalUrl.slice(prefix.length);
  const q = request.indexOf("?");
  const route = q === -1 ? request : request.slice(0, q);
  const query = q === -1 ? "" : request.slice(q + 1);

  const s = route.indexOf("/");
  const apiTarget = s === -1 ? route : route.slice(0, s);
  const apiPath = s === -1 ? "/" : route.slice(s);

  const type = API_TYPES[apiTarget];
  if (!type) return res.status(400).json({ error: "Invalid API target", target: apiTarget });

  const params = new URLSearchParams(query);
  if (apiPath === "/") {
    params.set("", apiTarget);
    return res.redirect(302, `/?${params.toString()}`);
  }

  params.set("type", type);
  const search = params.toString();
  req.url = apiPath === "/servers" || apiPath.startsWith("/servers/")
    ? `${apiPath}?${search}`
    : `/api${apiPath}?${search}`;
  next();
}
