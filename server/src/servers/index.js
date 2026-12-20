import { readFileSync } from "node:fs";

const load = (name) =>
  JSON.parse(readFileSync(new URL(`./${name}.json`, import.meta.url), "utf8"));

const servers = {
  sandbox: load("sandbox"),
  dev: load("dev"),
  normal: load("normal")
};

export default function getServers(type) {
  return servers[type] ?? servers.normal;
}