const serverData = require("./servers.json");

const MODES = [
    "normal",
    "sandbox",
    "dev"
];

function getServers(type) {
    if (!MODES.includes(type)) {
        throw new Error(`Unknown game mode: ${type}`);
    }

    return serverData;
}

module.exports = getServers;