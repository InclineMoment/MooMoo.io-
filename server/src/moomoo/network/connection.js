import msgpack from "msgpack-lite";
import ConnectionLimit from "./limit.js";
export default class Connection {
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
  send(id, type) {
    const connection = this.connections[id];
    const data = Array.prototype.slice.call(arguments, 2);
    if (connection && connection.ws.readyState === 1) {
      connection.ws.send(msgpack.encode([type, data]));
    }
  }
  broadcast(type) {
    const data = Array.prototype.slice.call(arguments, 1);
    for (const id of Object.keys(this.connections)) {
      this.send(Number(id), type, ...data);
    }
  }
  get full() {
    return this.count >= this.maxPlayers;
  }
}