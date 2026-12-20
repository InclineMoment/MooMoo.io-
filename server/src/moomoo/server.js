import msgpack from "msgpack-lite";
import Connection from "./network/connection.js";
import { handlePacket } from "./network/packetHandler.js";
import UTILS from "./libs/utils.js";
import baseConfig from "./config.js";
import items from "./data/items.js";
import store from "./data/store.js";
import GameObject from "./data/gameObject.js";
import ObjectManager from "./data/objectManager.js";
import Player from "./data/player.js";
import Projectile from "./data/projectile.js";
import ProjectileManager from "./data/projectileManager.js";
import AI from "./data/ai.js";
import AiManager from "./data/aiManager.js";
import Tribe from "./data/tribe.js"
import TribeManager from "./data/tribeManager.js"
export class game {
  constructor(mode, serverConfig) {
    this.mode = mode;
    this.serverConfig = serverConfig;
    this.config = {
      ...baseConfig
    };
    this.config.inSandbox = mode === "sandbox";
    this.config.canHitObj = true;
    this.config.isStarted = false;
    this.server = new Connection(Number(serverConfig.playerCapacity ?? 40), Number(serverConfig.playerCount ?? 0));
    this.players = new Map();
    this.playerList = [];
    this.ais = [];
    this.gameObjects = [];
    this.projectiles = [];
    this.playersSid = [];
    this.gameIntervals = {};
    this.nextSid = 1;
    this.hats = store.hats;
    this.accessories = store.accessories;
    this.tribeManager = null;
    this.setupServer();
  }
  canConnect(addr) {
    return this.server.canConnect(addr);
  }
  getNextSid() {
    while (this.playersSid.includes(this.nextSid)) {
      this.nextSid++;
    }
    const sid = this.nextSid++;
    this.playersSid.push(sid);
    return sid;
  }
  connect(ws, addr) {
    const id = this.server.connect(ws, addr);
    if (id === null) {
      return null;
    }
    const sid = this.getNextSid();
    ws.id = id;
    ws.sid = sid;
    let player;
    try {
      player = new Player(id, sid, this.config, UTILS, this.projectileManager, this.objectManager, this.playerList, this.ais, items, this.hats, this.accessories, this, this.scoreCallback.bind(this), this.iconCallback.bind(this), this.mode.toUpperCase());
    } catch (error) {
      this.server.disconnect(id);
      this.playersSid.splice(this.playersSid.indexOf(sid), 1);
      console.error("[Game] Player creation failed:", error);
      ws.close(1011, "Player initialization failed");
      return null;
    }
    player.visible = false;
    player.ws = ws;
    this.players.set(id, player);
    this.playerList.push(player);
    this.serverConfig.playerCount = this.count;
    ws.on("message", raw => {
      let type;
      let data;
      try {
        [type, data] = msgpack.decode(raw);
      } catch {
        return ws.close(1003, "Malformed data");
      }
      this.message(id, type, data);
    });
    ws.on("close", () => {
      if (player.team && this.tribeManager) {
        if (player.isLeader) {
          this.broadcast("1", player.team);
          this.tribeManager.deleteTribe(player.team);
        } else {
          this.tribeManager.getTribe(player.team)?.removePlayer(player);
        }
      }
      this.broadcast("E", id);
      if (this.objectManager) {
        this.objectManager.removeAllItems(sid, this);
      }
      const index = this.playerList.indexOf(player);
      if (index !== -1) {
        this.playerList.splice(index, 1);
      }
      const sidIndex = this.playersSid.indexOf(sid);
      if (sidIndex !== -1) {
        this.playersSid.splice(sidIndex, 1);
      }
      this.players.delete(id);
      this.serverConfig.playerCount = this.count;
      this.updateLeaderboard();
      this.iconCallback();
      console.log(`Disconnected ${id} (${this.serverConfig.region}:${this.serverConfig.name}) ${this.count}/${this.maxPlayers}`);
    });
    const teamsData = [];
    if (this.tribeManager) {
      for (const key in this.tribeManager.tribes) {
        teamsData.push(this.tribeManager.tribes[key].getData());
      }
    }
    this.send(id, "io-init", id);
    this.send(id, "A", {
      teams: teamsData
    });
    console.log(`Connected ${id} (${this.serverConfig.region}:${this.serverConfig.name}) ${this.count}/${this.maxPlayers}`);
    return id;
  }
  message(id, type, data) {
    const player = this.players.get(id);
    if (!player) {
      return;
    }
    try {
      if (!handlePacket(this, player, type, data)) {
        console.log(`Unknown packet: ${type} from ${id}`);
      }
    } catch (error) {
      console.error(`Packet error from ${id}:`, error);
      player.ws?.close(1011, "Packet processing error");
    }
  }
  send(id, type, ...data) {
    this.server.send(id, type, ...data);
  }
  broadcast(type, ...data) {
    this.server.broadcast(type, ...data);
  }
  sendAll(type, ...data) {
    this.broadcast(type, ...data);
  }
  kick(id) {
    const connection = this.server.connections[id];
    const ws = connection?.ws ?? connection;
    if (ws && typeof ws.close === "function") {
      ws.close(1000, "Kicked");
    }
  }
  findPlayerBySID(sid) {
    for (const player of this.playerList) {
      if (player.sid === sid) {
        return player;
      }
    }
    return null;
  }
  updateLeaderboard() {
    const data = this.playerList.filter(player => player.alive).sort(UTILS.sortByPoints).slice(0, 10).flatMap(player => [player.sid, player.name, player.points]);
    this.broadcast("G", data);
  }
  scoreCallback(player, amount) {
    player.points += amount;
    player.earnXP(amount);
    this.send(player.id, "N", "points", Math.round(player.points), 1);
  }
  iconCallback() {
    let highestKill = 0;
    let highest = null;
    for (let i = 0; i < this.playerList.length; i++) {
      const player = this.playerList[i];
      player.iconIndex = 0;
      if (player.alive && player.kills > 0 && (highest === null || highestKill < player.kills)) {
        highest = i;
        highestKill = player.kills;
      }
    }
    if (highest !== null) {
      this.playerList[highest].iconIndex = 1;
    }
  }
  setupServer() {
    for (const interval in this.gameIntervals) {
      clearInterval(this.gameIntervals[interval]);
    }
    this.config.isStarted = false;
    this.ais = [];
    this.playerList = [];
    this.gameObjects = [];
    this.projectiles = [];
    this.playersSid = [];
    this.players.clear();
    this.objectManager = new ObjectManager(GameObject, this.gameObjects, UTILS, this.config, this.playerList, this);
    this.aiManager = new AiManager(this.ais, AI, this.playerList, items, this.objectManager, this.config, UTILS, this.scoreCallback.bind(this), this);
    this.projectileManager = new ProjectileManager(Projectile, this.projectiles, this.playerList, this.ais, this.objectManager, items, this.config, UTILS, this);
    this.tribeManager = new TribeManager(
      Tribe,
      this.findPlayerBySID.bind(this),
      this
    );
    if (["normal", "sandbox"].includes(this.mode)) {
      this.config.inSandbox = this.mode === "sandbox";
      this.config.canHitObj = true;
      this.addBossArenaStones(this.config.totalRocks - 1, this.config.rockScales[1], this.config.mapScale / 2, this.config.mapScale - this.config.snowBiomeTop / 2);
      this.addVolcano();
      this.addVolcanoAnimals();
      this.addTree(200);
      this.addBush(100);
      this.addCacti(20);
      this.addStoneGold(100, true);
      this.addStoneGold(10, false);
      this.addRiverStone(15);
      this.addAnimal();
    } else if (this.mode === "dev") {
      this.config.inSandbox = false;
      this.config.canHitObj = true;
      this.addBossArenaStones(this.config.totalRocks - 1, this.config.rockScales[1], this.config.mapScale / 2, this.config.mapScale - this.config.snowBiomeTop / 2);
      this.addTree(200);
      this.addBush(100);
      this.addCacti(20);
      this.addStoneGold(100, true);
      this.addStoneGold(10, false);
      this.addRiverStone(15);
      this.addAnimal();
    }
    this.config.isStarted = true;
    this.startGameLoops();
  }
  startGameLoops() {
    for (const interval in this.gameIntervals) {
      clearInterval(this.gameIntervals[interval]);
    }
    this.gameIntervals = {};
    let lastUpdate = Date.now();
    this.gameIntervals.main = setInterval(() => {
      const now = Date.now();
      const delta = now - lastUpdate;
      lastUpdate = now;
      for (const player of this.playerList) {
        player.update(delta);

        if (player.chatCooldown > 0) {
          player.chatCooldown = Math.max(0, player.chatCooldown - delta);
        }
      }
      for (const ai of this.ais) {
        ai.update(delta);
      }
      for (const projectile of this.projectiles) {
        projectile.update(delta);
      } // Turret targeting
      for (const player of this.playerList) {
        if (!player || !player.alive) {
          continue;
        }
        if (player.shootCount > 0) {
          player.shootCount -= delta;
        } else if (player.skin?.turret) {
          let target = null;
          let bestDist = Infinity;
          for (const other of this.playerList) {
            if (other.alive && other.sid !== player.sid && (!other.team || other.team !== player.team)) {
              const dist = UTILS.getDistance(player.x, player.y, other.x, other.y);
              if (dist < player.skin.turret.range && dist < bestDist) {
                bestDist = dist;
                target = other;
              }
            }
          }
          for (const ai of this.ais) {
            if (ai.alive && ai.hostile) {
              const dist = UTILS.getDistance(player.x, player.y, ai.x, ai.y);
              if (dist < player.skin.turret.range && dist < bestDist) {
                bestDist = dist;
                target = ai;
              }
            }
          }
          if (target) {
            player.shootCount = player.skin.turret.rate;
            this.projectileManager.addProjectile(player.x, player.y, UTILS.getDirection(target.x, target.y, player.x, player.y), player.skin.turret.range, 1.5, player.skin.turret.proj, player);
          }
        }
      } // Object targeting
      for (const obj of this.objectManager.updateObjects) {
        if (obj.shootCount > 0) {
          obj.shootCount -= delta;
          continue;
        }
        let target = null;
        let bestDist = Infinity;
        for (const player of this.playerList) {
          if (!player.alive) {
            continue;
          }
          let isEnemy = true;
          if (obj.owner) {
            if (player.sid === obj.owner.sid) {
              isEnemy = false;
            } else if (player.team && obj.owner.team && player.team === obj.owner.team) {
              isEnemy = false;
            }
          }
          if (isEnemy) {
            const dist = UTILS.getDistance(obj.x, obj.y, player.x, player.y);
            if (dist < obj.shootRange && dist < bestDist) {
              bestDist = dist;
              target = player;
            }
          }
        }
        for (const ai of this.ais) {
          if (ai.alive && ai.hostile) {
            const dist = UTILS.getDistance(obj.x, obj.y, ai.x, ai.y);
            if (dist < obj.shootRange && dist < bestDist) {
              bestDist = dist;
              target = ai;
            }
          }
        }
        if (target) {
          obj.dir = UTILS.getDirection(target.x, target.y, obj.x, obj.y);
          obj.shootCount = obj.shootRate;
          this.projectileManager.addProjectile(obj.x, obj.y, obj.dir, obj.shootRange, 1.5, obj.projectile, obj.owner, obj.sid);
          this.broadcast("M", obj.sid, obj.dir);
        }
      } // Player, AI and object updates
      for (const player of this.playerList) {
        if (!player) {
          continue;
        }
        const playersData = [];
        for (const other of this.playerList) {
          if (other && player.canSee(other)) {
            if (!other.sentTo[player.id]) {
              other.sentTo[player.id] = 1;
              this.send(player.id, "D", [other.id, other.sid, other.name, other.x, other.y, other.dir, other.health, other.maxHealth, this.config.playerScale, other.skinColor], other.id === player.id);
            }
            if (other.alive) {
              playersData.push(other.sid, other.x, other.y, other.dir, other.buildIndex, other.weaponIndex, this.config.fetchVariant(other).id, other.team, other.isLeader ? 1 : 0, other.shameTimer > 0 ? 45 : other.skinIndex, other.tailIndex, other.iconIndex, other.zIndex);
            }
          }
        }
        this.send(player.id, "a", playersData);
        const aiData = [];
        for (const ai of this.ais) {
          if (ai && ai.alive && player.canSee(ai)) {
            aiData.push(ai.sid, ai.index, ai.x, ai.y, ai.dir, ai.health, ai.nameIndex);
          }
        }
        this.send(player.id, "I", aiData);
        const objectsData = [];
        for (const obj of this.gameObjects) {
          if (obj && obj.active && player.canSee(obj) && obj.visibleToPlayer(player) && !obj.sentTo[player.id]) {
            obj.sentTo[player.id] = 1;
            objectsData.push(obj.sid, obj.x, obj.y, obj.dir, obj.scale, obj.type, obj.id, obj.owner?.sid);
          }
        }
        this.send(player.id, "H", objectsData);
      }
    }, 1000 / this.config.serverUpdateRate); // Leaderboard
    this.gameIntervals.leaderboard = setInterval(() => {
      for (const player of this.playerList) {
        if (player.pps) {
          this.scoreCallback(player, player.pps);
        }
      }
      this.updateLeaderboard();
    }, 1000); // Minimap
    this.gameIntervals.map = setInterval(() => {
      if (this.tribeManager) {
        for (const key in this.tribeManager.tribes) {
          const members = this.tribeManager.tribes[key].members;
          const positions = [];
          for (const member of members) {
            const player = this.findPlayerBySID(member);
            if (player) {
              positions.push(player.x, player.y);
            }
          }
          for (let i = 0; i < members.length; i++) {
            const player = this.findPlayerBySID(members[i]);
            if (player) {
              const otherPositions = positions.filter((value, index) => ![i * 2, i * 2 + 1].includes(index));
              this.send(player.id, "7", otherPositions);
            }
          }
        }
      }
      for (const player of this.playerList) {
        if (player.team == null) {
          this.send(player.id, "7", 0);
        }
      }
    }, 3000);
  }
  addBossArenaStones(count, scale, centerX, centerY) {
    const areaScale = scale * count / Math.PI;
    for (let i = 0; i <= count; i++) {
      let x = centerX + areaScale * Math.cos(i * 2 * Math.PI / count);
      let y = centerY + areaScale * Math.sin(i * 2 * Math.PI / count);
      let size = UTILS.randInt(0, 1);
      if (i === 0) {
        x -= 175;
        size = 2;
      } else if (i === count) {
        x += 175;
        size = 2;
      }
      this.objectManager.add(this.objectManager.objects.length, x, y, UTILS.randFloat(-Math.PI, Math.PI), this.config.rockScales[size], 2, null, true, null);
    }
  }
  addVolcano() {
    const volcanoData = {
      name: "volcano",
      health: Infinity,
      maxHealth: Infinity
    };
    this.objectManager.add(0, this.config.volcanoLocationX, this.config.volcanoLocationY, 0, this.config.volcanoScale, 4, volcanoData, true, null);
  }
  isNearVolcano(x, y, scale = 0) {
    const distance = UTILS.getDistance(
      x,
      y,
      this.config.volcanoLocationX,
      this.config.volcanoLocationY
    );

    return distance < this.config.volcanoScale + scale + 100;
  }
  addTree(count) {
    for (let j = 0; j < count; j++) {
      const x = UTILS.randFloat(0, this.config.mapScale);
      const y = UTILS.randInt(0, 1) ? UTILS.randFloat(0, 6850) : UTILS.randFloat(7550, 12000);
      const scale = this.config.treeScales[UTILS.randInt(0, 3)];
      const overlap = this.isNearVolcano(x, y, scale) || this.gameObjects.some(obj => UTILS.getDistance(x, y, obj.x, obj.y) < 100 + scale);
      if (!overlap) {
        this.objectManager.add(this.objectManager.objects.length, x, y, UTILS.randFloat(-Math.PI, Math.PI), scale, 0, null, true, null);
      }
    }
  }
  addBush(count) {
    for (let j = 0; j < count; j++) {
      const x = UTILS.randFloat(0, this.config.mapScale);
      const y = UTILS.randInt(0, 1) ? UTILS.randFloat(0, 6850) : UTILS.randFloat(7550, 12000);
      const scale = this.config.bushScales[UTILS.randInt(0, 2)];
      const overlap = this.isNearVolcano(x, y, scale) || this.gameObjects.some(obj => UTILS.getDistance(x, y, obj.x, obj.y) < 100 + scale);
      if (!overlap) {
        this.objectManager.add(this.objectManager.objects.length, x, y, UTILS.randFloat(-Math.PI, Math.PI), scale, 1, null, true, null);
      }
    }
  }
  addCacti(count) {
    for (let j = 0; j < count; j++) {
      const x = UTILS.randFloat(0, this.config.mapScale);
      const y = UTILS.randFloat(12000, this.config.mapScale);
      const scale = this.config.bushScales[2];
      const overlap = this.isNearVolcano(x, y, scale) || this.gameObjects.some(obj => UTILS.getDistance(x, y, obj.x, obj.y) < 100 + scale);
      if (!overlap) {
        const id = this.objectManager.objects.length;
        this.objectManager.add(id, x, y, UTILS.randFloat(-Math.PI, Math.PI), scale, 1, null, true, null);
        const obj = this.objectManager.objects[id];
        if (obj) {
          obj.dmg = 35;
        }
      }
    }
  }
  addStoneGold(count, isStone) {
    for (let j = 0; j < count; j++) {
      const x = UTILS.randFloat(0, this.config.mapScale);
      const y = UTILS.randInt(0, 1) ? UTILS.randFloat(0, 6850) : UTILS.randFloat(7550, this.config.mapScale);
      const scale = this.config.rockScales[UTILS.randInt(0, 2)];
      const overlap = this.isNearVolcano(x, y, scale) || this.gameObjects.some(obj => UTILS.getDistance(x, y, obj.x, obj.y) < 100 + scale);
      if (!overlap) {
        this.objectManager.add(this.objectManager.objects.length, x, y, UTILS.randFloat(-Math.PI, Math.PI), scale, isStone ? 2 : 3, null, true, null);
      }
    }
  }
  addRiverStone(count) {
    for (let j = 0; j < count; j++) {
      const x = UTILS.randFloat(0, this.config.mapScale);
      const y = UTILS.randFloat(6850, 7550);
      const scale = this.config.rockScales[UTILS.randInt(0, 2)];
      const overlap = this.gameObjects.some(obj => UTILS.getDistance(x, y, obj.x, obj.y) < 100 + scale);
      if (!overlap) {
        this.objectManager.add(this.objectManager.objects.length, x, y, UTILS.randFloat(-Math.PI, Math.PI), scale, 2, null, true, null);
      }
    }
  }
  addAnimal() {
    const counts = [10, 10, 10, 2, 15, 2, 1, 1, 1];
    for (let i = 0; i < counts.length; i++) {
      for (let j = 0; j < counts[i]; j++) {
        this.aiManager.spawn(counts[i] === 1 ? this.config.mapScale / 2 : UTILS.randFloat(0, this.config.mapScale), counts[i] === 1 ? this.config.mapScale - this.config.snowBiomeTop / 2 : UTILS.randFloat(0, this.config.mapScale), Math.PI / 2, i);
      }
    }
  }
  addVolcanoAnimals() {
    const centerX = this.config.volcanoLocationX;
    const centerY = this.config.volcanoLocationY;
    const ids = [9, 10, 11];
    for (const id of ids) {
      const angle = UTILS.randFloat(-Math.PI, Math.PI);
      const radius = UTILS.randFloat(0, Math.max(0, this.config.innerVolcanoScale - 20));
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      this.aiManager.spawn(x, y, Math.PI / 2, id);
    }
  }
  get count() {
    return this.server.count;
  }
  get maxPlayers() {
    return this.server.maxPlayers;
  }
}