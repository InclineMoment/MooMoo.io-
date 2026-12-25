const { writeFile } = require("node:fs");
const path = require("node:path");
const serverData = require("../servers.json"); // same object /serverData sends
const { game } = require("../moomoo.io/server.js");
const { PUBLIC_DIR } = require("../config.js");
const { log } = require("../logger.js");

const FILE = path.join(PUBLIC_DIR, "serverData.js");
const MODES = {
  "moomoo.io": "normal",
  "sandbox.moomoo.io": "sandbox",
  "dev.moomoo.io": "dev"
};
const games = new Map();
let writeTimer = null;

function saveServerData() {
  if (writeTimer) return;
  writeTimer = setTimeout(() => {
    writeTimer = null;
    writeFile(FILE, `window.vultr = ${JSON.stringify(serverData)};\n`, error => {
      if (error) log.warn("registry", error.message);
    });
  }, 200);
}

// serverId looks like "8:6:0" (region:index:gameIndex)
function findGame(mode, serverId) {
  const type = MODES[mode];
  const parts = String(serverId).split(":");
  if (!type || parts.length !== 3) return null;
  const [region, index, gameIndex] = parts;
  const server = serverData.servers.find(s => s.region === `vultr:${region}` && s.index === Number(index));
  const slot = server?.games[Number(gameIndex)];
  if (!slot) return null;

  const key = `${type}:${server.region}:${server.index}:${Number(gameIndex)}`;
  if (!games.has(key)) {
    const instance = new game(type, {
      region: server.region,
      name: server.index,
      playerCapacity: 40,
      playerCount: 0
    });
    games.set(key, { instance, slot });
  }
  return games.get(key);
}

function updateCount({ instance, slot }) {
  slot.playerCount = instance.count;
  saveServerData();
}

// start from zero after a restart
for (const server of serverData.servers) {
  for (const slot of server.games) slot.playerCount = 0;
}
saveServerData();

module.exports = { findGame, updateCount };