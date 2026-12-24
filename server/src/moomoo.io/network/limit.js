class ConnectionLimit {
  constructor(max = 3) {
    this.max = max;
    this.total = 0;
  }

  connections = new Map();

  up(addr) {
    if (this.check(addr)) {
      return false;
    }

    this.connections.set(addr, (this.connections.get(addr) ?? 0) + 1);
    this.total++;
    return true;
  }

  down(addr) {
    if (!this.connections.has(addr)) {
      return;
    }

    const count = this.connections.get(addr) - 1;

    if (count <= 0) {
      this.connections.delete(addr);
    } else {
      this.connections.set(addr, count);
    }

    this.total--;
  }

  check(addr) {
    return (this.connections.get(addr) ?? 0) >= this.max;
  }

  get count() {
    return this.total;
  }
}

module.exports = ConnectionLimit;