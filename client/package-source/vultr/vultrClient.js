import md5 from "md5";
import m from "mithril";

let connectionInterval;
const API_TARGETS = {
    normal: "moomoo.io",
    sandbox: "sandbox.moomoo.io",
    dev: "dev.moomoo.io"
};
function VultrClient(baseUrl, devPort, lobbySize, lobbySpread, rawIPs, apiType = "normal") {
    this.debugLog = false;

    this.baseUrl = baseUrl;
    this.apiType = apiType;
    this.apiTarget = API_TARGETS[apiType] || apiType || API_TARGETS.normal;

    this.lobbySize = lobbySize;
    this.devPort = devPort;
    this.lobbySpread = lobbySpread;
    this.rawIPs = !!rawIPs;

    this.server = undefined;
    this.gameIndex = undefined;

    this.callback = undefined;
    this.errorCallback = undefined;
}
VultrClient.prototype.regionInfo = {
    local: {
        name: "Local",
        latitude: 0,
        longitude: 0
    },
    eu: {
        name: "Frankfurt",
        latitude: 50.1211273,
        longitude: 8.496137
    },
    na: {
        name: "Miami",
        latitude: 40.1393329,
        longitude: -75.8521818
    },
    sea: {
        name: "Singapore",
        latitude: 1.3147268,
        longitude: 103.7065876
    },
    0: {
        name: "Local",
        latitude: 0,
        longitude: 0
    },
    "us-east": {
        name: "Miami",
        latitude: 40.1393329,
        longitude: -75.8521818
    },
    miami: {
        name: "Miami",
        latitude: 40.1393329,
        longitude: -75.8521818
    },
    "us-west": {
        name: "Silicon Valley",
        latitude: 47.6149942,
        longitude: -122.4759879
    },
    siliconvalley: {
        name: "Silicon Valley",
        latitude: 47.6149942,
        longitude: -122.4759879
    },
    gb: {
        name: "London",
        latitude: 51.5283063,
        longitude: -0.382486
    },
    london: {
        name: "London",
        latitude: 51.5283063,
        longitude: -0.382486
    },
    "eu-west": {
        name: "Frankfurt",
        latitude: 50.1211273,
        longitude: 8.496137
    },
    frankfurt: {
        name: "Frankfurt",
        latitude: 50.1211273,
        longitude: 8.496137
    },
    au: {
        name: "Sydney",
        latitude: -33.8479715,
        longitude: 150.651084
    },
    sydney: {
        name: "Sydney",
        latitude: -33.8479715,
        longitude: 150.651084
    },
    saopaulo: {
        name: "São Paulo",
        latitude: 23.5558,
        longitude: 46.6396
    },
    sg: {
        name: "Singapore",
        latitude: 1.3147268,
        longitude: 103.7065876
    },
    singapore: {
        name: "Singapore",
        latitude: 1.3147268,
        longitude: 103.7065876
    }
};

VultrClient.prototype.start = function (query, callback, errorCallback, bypass) {
    this.callback = callback;
    this.errorCallback = errorCallback;

    if (bypass) {
        return callback();
    }

    const parsed = this.parseServerQuery(query);

    if (parsed && parsed.length > 0) {
        this.log("Found server in query.");

        this.password = parsed[2];
        this.connect(parsed[0], parsed[1]);
    } else {
        this.errorCallback("Unable to find server");
    }
};

VultrClient.prototype.parseServerQuery = function (query) {
    const params = new URLSearchParams(location.search, true);
    const server = query || params.get("server");

    if (typeof server !== "string") {
        return [];
    }

    const [region, serverName] = server.split(":");

    return [
        region,
        serverName,
        params.get("password")
    ];
};

VultrClient.prototype.findServer = function (region, serverName) {
    const servers = this.servers?.[region] || [];
    for (let i = 0; i < servers.length; i++) {
        const server = servers[i];

        if (server.name === serverName) {
            return server;
        }
    }

    console.warn(
        "Could not find server in region " +
        region +
        " with serverName " +
        serverName +
        "."
    );
};

VultrClient.prototype.seekServer = function (region, isPrivate, serverKey) {
    if (serverKey == null) {
        serverKey = "random";
    }

    if (isPrivate == null) {
        isPrivate = false;
    }

    const modes = ["random"];
    const lobbySize = this.lobbySize;
    const lobbySpread = this.lobbySpread;

    const servers = this.servers[region]
        .flatMap(serverGroup => {
            let gameIndex = 0;

            return serverGroup.games.map(game => {
                const index = gameIndex++;

                return {
                    region: serverGroup.region,
                    index: serverGroup.index * serverGroup.games.length + index,
                    gameIndex: index,
                    gameCount: serverGroup.games.length,
                    playerCount: game.playerCount,
                    playerCapacity: game.playerCapacity,
                    isPrivate: game.isPrivate
                };
            });
        })
        .filter(game => {
            return !game.isPrivate;
        })
        .filter(game => {
            if (isPrivate) {
                return game.playerCount == 0 &&
                    game.gameIndex >= game.gameCount / 2;
            } else {
                return true;
            }
        })
        .filter(game => {
            if (serverKey == "random") {
                return true;
            } else {
                return modes[game.index % modes.length].key == serverKey;
            }
        })
        .sort((a, b) => {
            return b.playerCount - a.playerCount;
        })
        .filter(game => {
            return game.playerCount < lobbySize;
        });

    if (isPrivate) {
        servers.reverse();
    }

    if (servers.length === 0) {
        this.errorCallback("No open servers.");
        return;
    }

    const randomCount = Math.min(lobbySpread, servers.length);

    let randomIndex = Math.floor(Math.random() * randomCount);
    randomIndex = Math.min(randomIndex, servers.length - 1);

    const selectedServer = servers[randomIndex];

    const serverRegion = selectedServer.region;
    const groupIndex = Math.floor(
        selectedServer.index / selectedServer.gameCount
    );
    const gameIndex = selectedServer.index % selectedServer.gameCount;

    this.log("Found server.");

    return [
        serverRegion,
        groupIndex,
        gameIndex
    ];
};

VultrClient.prototype.connect = function (region, serverName, gameIndex) {
    if (this.connected) {
        return;
    }

    const server = this.findServer(region, serverName);

    if (server == null) {
        this.errorCallback(
            "Failed to find server for region " +
            region +
            " and serverName " +
            serverName
        );

        return;
    }

    this.log("Connecting to server", server, "with game index", gameIndex);

    if (server.playerCount >= server.playerCapacity) {
        this.errorCallback("Server is already full.");
        return;
    }

    window.history.replaceState(
        document.title,
        document.title,
        this.generateHref(region, serverName, this.password)
    );

    this.server = server;
    this.gameIndex = gameIndex;

    this.log(
        "Calling callback with address",
        this.serverAddress(server),
        "on port",
        this.serverPort(server)
    );

    this.callback(
        this.serverAddress(server),
        this.serverPort(server),
        gameIndex
    );

    if (connectionInterval) {
        clearInterval(connectionInterval);
    }
};

VultrClient.prototype.switchServer = function (region, serverName) {
    this.switchingServers = true;
    window.location = this.generateHref(region, serverName, null);
};
VultrClient.prototype.generateHref = function (region, serverName, password) {
    let href = new URLSearchParams(window.location.search);
    href.set("server", `${region}:${serverName}`);
    if (password) {
        href.set("password", password);
    } else {
        href.delete("password");
    }
    return window.location.pathname + "?" + href.toString();
};

VultrClient.prototype.serverAddress = function (server) {
    if (server.region == 0) {
        return "localhost";
    } else {
        return server.key + "." + server.region + "." + this.baseUrl;
    }
};

VultrClient.prototype.serverPort = function (server) {
    return server.port;
};

function findBestServer(servers) {
    servers = servers.filter(server => {
        return server.playerCount !== server.playerCapacity;
    });

    const minPing = Math.min(
        ...servers.map(server => server.ping || Infinity)
    );

    const bestPing = servers.filter(server => {
        return server.ping === minPing;
    });

    if (!bestPing.length) {
        return null;
    } else {
        return bestPing.reduce((server, nextServer) => {
            return server.playerCount > nextServer.playerCount
                ? server
                : nextServer;
        });
    }
}

VultrClient.prototype.processServers = function (servers) {
    if (connectionInterval) {
        clearInterval(connectionInterval);
    }

    return new Promise(resolve => {
        const regions = {};

        const pingData = regionKey => {
            const regionServers = regions[regionKey];
            const firstServer = regionServers[0];

            const pingUrl = `${window.location.origin}/api?=${this.apiTarget}/servers/ping?t=${encodeURIComponent(firstServer.key)}`;
            const startTime = new Date().getTime();

            return Promise.race([
                fetch(pingUrl)
                    .then(() => {
                        const pingTime = new Date().getTime() - startTime;

                        regionServers.forEach(server => {
                            server.pings = server.pings ?? [];
                            server.pings.push(pingTime);

                            if (server.pings.length > 10) {
                                server.pings.shift();
                            }

                            server.ping = Math.floor(
                                server.pings.reduce((sum, ping) => {
                                    return sum + ping;
                                }, 0) / server.pings.length
                            );
                        });
                    })
                    .catch(() => { }),

                new Promise(timeoutResolve => {
                    setTimeout(() => timeoutResolve(), 100);
                })
            ]);
        };

        const updateAllRegions = async () => {
            await Promise.all(
                Object.keys(regions).map(pingData)
            );

            if (!window.blockRedraw) {
                m.redraw();
            }
        };

        servers.forEach(server => {
            regions[server.region] = regions[server.region] || [];
            regions[server.region].push(server);
        });

        for (const region in regions) {
            regions[region] = regions[region].sort((a, b) => {
                return b.playerCount - a.playerCount;
            });
        }

        this.servers = regions;

        let selectedServer;

        const [queryRegion, queryName] = this.parseServerQuery();

        servers.forEach(server => {
            if (
                queryRegion === server.region &&
                queryName === server.name
            ) {
                server.selected = true;
                selectedServer = server;
            }
        });

        updateAllRegions()
            .then(updateAllRegions)
            .then(() => {
                if (selectedServer) {
                    return;
                }

                let fallback = findBestServer(servers);

                if (!fallback) {
                    fallback = servers[0];
                }

                if (fallback) {
                    fallback.selected = true;

                    window.history.replaceState(
                        document.title,
                        document.title,
                        this.generateHref(
                            fallback.region,
                            fallback.name,
                            this.password
                        )
                    );
                }

                if (!window.blockRedraw) {
                    m.redraw();
                }
            })
            .then(updateAllRegions)
            .catch(error => { })
            .finally(resolve);

        connectionInterval = setInterval(updateAllRegions, 5000);
    });
};

VultrClient.prototype.ipToHex = function (ip) {
    return ip
        .split(".")
        .map(part => {
            return ("00" + parseInt(part).toString(16)).substr(-2);
        })
        .join("")
        .toLowerCase();
};

VultrClient.prototype.hashIP = function (ip) {
    return md5(this.ipToHex(ip));
};

VultrClient.prototype.log = function () {
    if (this.debugLog) {
        return console.log.apply(undefined, arguments);
    }

    if (console.verbose) {
        return console.verbose.apply(undefined, arguments);
    }
};

VultrClient.prototype.stripRegion = function (region) {
    if (region.startsWith("vultr:")) {
        region = region.slice(6);
    } else if (region.startsWith("do:")) {
        region = region.slice(3);
    }

    return region;
};

export default VultrClient;