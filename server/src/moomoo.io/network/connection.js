const msgpack = require("msgpack-lite");
const ConnectionLimit = require("./limit.js");

class Connection {
    constructor(maxPlayers = 40, currentCount = 0) {
        this.connections = {};
        this.connectionLimit = new ConnectionLimit(3);
        this.maxPlayers = maxPlayers;
        this.count = currentCount;
        this.nextId = 1;
    }

    canConnect(addr) {
        if (this.count >= this.maxPlayers) {
            return "full";
        }
        if (this.connectionLimit.check(addr)) {
            return "ip-limit";
        }
        return null;
    }

    connect(ws, addr) {
        if (this.canConnect(addr)) {
            return null;
        }
        if (!this.connectionLimit.up(addr)) {
            return null;
        }

        const id = this.nextId++;
        this.connections[id] = {
            ws,
            addr
        };

        this.count++;

        ws.on("close", () => {
            this.disconnect(id);
        });

        return id;
    }

    disconnect(id) {
        const connection = this.connections[id];
        if (!connection) {
            return;
        }

        this.connectionLimit.down(connection.addr);
        delete this.connections[id];
        this.count--;
    }

    send(id, type, ...data) {
        const connection = this.connections[id];
        if (connection && connection.ws.readyState === 1) {
            connection.ws.send(msgpack.encode([type, data]));
        }
    }

    broadcast(type, ...data) {
        let payload = null;

        for (const id in this.connections) {
            const ws = this.connections[id].ws;
            if (ws.readyState !== 1) continue;

            payload ??= msgpack.encode([type, data]);
            ws.send(payload);
        }
    }

    get full() {
        return this.count >= this.maxPlayers;
    }
}

module.exports = Connection;