import getServers from "./index.js";
import { game } from "../moomoo/server.js";
import { API_TYPES } from "../core/config.js";

export const serverKey = (mode, region, name) => `${mode}:${region}:${name}`;

export function createRegistry() {
  const gameInstances = new Map();
  const fullServers = new Map();
  const configs = new Map();

  for (const mode of Object.values(API_TYPES)) {
    for (const cfg of getServers(mode)) {
      const key = serverKey(mode, cfg.region, cfg.name);
      const count = Number(cfg.playerCount ?? 0);
      const max = Number(cfg.playerCapacity ?? 40);
      cfg.playerCount = count;
      configs.set(key, cfg);

      if (count >= max) {
        fullServers.set(key, { count, maxPlayers: max });
        continue;
      }
      gameInstances.set(key, new game(mode, cfg));
    }
  }
  const byMode = {};
  for (const key of gameInstances.keys()) {
    const mode = key.slice(0, key.indexOf(":"));
    byMode[mode] = (byMode[mode] ?? 0) + 1;
  }
  return { gameInstances, fullServers, configs, stats: { online: gameInstances.size, full: fullServers.size, byMode } };
}
