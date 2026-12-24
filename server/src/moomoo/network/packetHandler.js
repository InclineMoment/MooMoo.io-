import UTILS from "../libs/utils.js";
import items from "../data/items.js";
import store from "../data/store.js";
import { filter_chat } from "../libs/filterChat.js";
function findPlayerBySID(game, sid) {
  for (const player of game.players.values()) {
    if (player.sid === sid) {
      return player;
    }
  }
  return null;
}
function updateAlliancePlayers(game, tribe) {
  const members = [];
  for (const sid of tribe.members) {
    const player = game.findPlayerBySID(sid);
    if (player) {
      members.push(player.sid, player.name);
    }
  }
  for (const sid of tribe.members) {
    const player = game.findPlayerBySID(sid);
    if (player) {
      game.send(player.id, "4", members);
    }
  }
}
function pingSocketResponse(game, player) {
  game.send(player.id, "0");
}
function enterGame(game, player, data) {
  if (!data || !player.spawn) {
    return;
  }
  player.spawn(data.moofoll);
  player.setUserData(data);
  player.visible = false;
  const location = game.objectManager.fetchSpawnObj(player.sid) || [UTILS.randInt(0, game.config.mapScale), UTILS.randInt(0, game.config.mapScale)];
  player.setData([player.id, player.sid, player.name, location[0], location[1], 0, 100, 100, game.config.playerScale, player.skinColor]);
  game.send(player.id, "C", player.sid);
  game.updateLeaderboard();
}
function resetMoveDir(player) {
  if (player.alive) {
    player.resetMoveDir();
  }
}
function isValidWeaponIndex(index) {
  return typeof index === "number" && Number.isInteger(index) && index >= 0 && index < items.weapons.length;
}
function sendAtckState(player, mouseState, dir) {
  if (!player.alive) {
    return;
  }
  if (isValidDirection(dir)) {
    player.dir = dir;
  }
  player.mouseState = mouseState;
  if (mouseState) {
    if (player.buildIndex >= 0) {
      for (let i = 0; i < items.list.length; i++) {
        if (i === player.buildIndex) {
          player.buildItem(items.list[i]);
          player.mouseState = 0;
          break;
        }
      }
    } else {
      player.gathering = isValidWeaponIndex(player.weaponIndex) ? mouseState : 0;
    }
  }
}
function sendMoveDir(player, dir) {
  if (player.alive) {
    player.moveDir = dir;
  }
}
function isValidDirection(dir) {
  return typeof dir === "number" &&
    Number.isFinite(dir) &&
    dir >= -Math.PI &&
    dir <= Math.PI;
}
function sendDir(player, dir) {
  if (!player.alive || !isValidDirection(dir)) {
    return;
  }

  player.dir = dir;
}
function selectToBuild(game, player, index, weapon) {
  if (!player.alive) {
    return;
  }

  if (!Number.isInteger(index)) {
    game.kick(player.id);
    return;
  }

  if (weapon) {
    const w = items.weapons[index];

    if (!w || player.weapons[w.type] !== index) {
      game.kick(player.id);
      return;
    }

    player.buildIndex = -1;
    player.weaponIndex = index;
  } else {
    const item = items.list[index];

    if (!item || !player.items.includes(index)) {
      game.kick(player.id);
      return;
    }

    player.buildIndex = !player.canBuild(item) || player.buildIndex === index
      ? -1
      : index;
  }
}
function isUpgradeOption(player, index) {
  const weaponCount = items.weapons.length;
  const totalCount = weaponCount + items.list.length;

  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= totalCount
  ) {
    return false;
  }

  if (index < weaponCount) {
    const weapon = items.weapons[index];

    return !!weapon &&
      weapon.age === player.upgrAge &&
      (weapon.pre === undefined || player.weapons.includes(weapon.pre));
  }

  const item = items.list[index - weaponCount];

  return !!item &&
    item.age === player.upgrAge &&
    (item.pre === undefined || player.items.includes(item.pre));
}
function sendUpgrade(game, player, index) {
  if (!player.alive) {
    return;
  }

  if (!isUpgradeOption(player, index)) {
    game.kick(player.id);
    return;
  }

  if (player.upgradePoints <= 0) {
    return;
  }

  if (items.weapons[index]) {
    if (player.weaponIndex < 9 && index < 9) {
      player.weaponIndex = index;
    } else if (!(player.weaponIndex < 9) && !(index < 9)) {
      player.weaponIndex = index;
    }

    player.weapons[index < 9 ? 0 : 1] = index;
    game.send(player.id, "V", player.weapons, 1);
  } else {
    index -= items.weapons.length;

    const item = items.list[index];

    if (!item) {
      game.kick(player.id);
      return;
    }

    if (
      player.buildIndex !== -1 &&
      items.list[player.buildIndex]?.group.id === item.group.id
    ) {
      player.buildIndex = index;
    }

    let added = false;

    for (let i = 0; i < player.items.length; i++) {
      if (items.list[player.items[i]].group.id === item.group.id) {
        player.items[i] = index;
        added = true;
        break;
      }
    }

    if (!added) {
      player.items.push(index);
    }

    game.send(player.id, "V", player.items);
  }

  player.upgrAge++;
  player.upgradePoints--;

  game.send(player.id, "U", player.upgradePoints, player.upgrAge);
}
function sendLockDirOrAutoGather(player, type) {
  if (!player.alive) {
    return;
  }
  if (type === 0) {
    player.lockDir = player.lockDir ? 0 : 1;
  } else if (type === 1) {
    player.autoGather = player.autoGather ? 0 : 1;
  }
}
function storeFunction(game, player, type, id, index) {
  if (!player.alive) {
    return;
  }
  let obj = null;
  if (id !== 0) {
    const collection = index ? store.accessories : store.hats;
    obj = collection.find(item => item.id === id);
    if (!obj) {
      return;
    }
  }
  if (index) {
    if (type) {
      if (obj.price <= player.points) {
        player.addResource(3, -obj.price);
        game.send(player.id, "5", 0, id, index);
      }
    } else {
      player.tail = obj;
      player.tailIndex = id;
      game.send(player.id, "5", 1, id, index);
    }
  } else if (type) {
    if (obj.price <= player.points) {
      player.addResource(3, -obj.price);
      game.send(player.id, "5", 0, id, index);
    }
  } else {
    player.skin = obj;
    player.skinIndex = id;
    game.send(player.id, "5", 1, id, index);
  }
}
function createAlliance(game, player, name) {
  if (typeof name !== "string" || name.length <= 0 || !player.alive) {
    return;
  }
  if (game.tribeManager.getTribe(name) == null) {
    const clan = game.tribeManager.createTribe(name, player);
    game.broadcast("g", clan.getData());
    game.send(player.id, "3", name, 1);
    updateAlliancePlayers(game, clan);
  }
}
function leaveAlliance(game, player) {
  if (!player.alive) {
    return;
  }
  if (player.isLeader) {
    game.broadcast("1", player.team);
    game.tribeManager.deleteTribe(player.team);
  } else {
    const tribe = game.tribeManager.getTribe(player.team);
    if (!tribe) {
      return;
    }
    tribe.removePlayer(player);
    game.send(player.id, "3", null, 0);
    game.send(player.id, "4", []);
    updateAlliancePlayers(game, tribe);
  }
}
function sendJoinRequest(game, player, sid) {
  if (!player.alive) {
    return;
  }
  const clan = game.tribeManager.getTribe(sid);
  if (!clan) {
    return;
  }
  const sent = clan.joinQueue.some(request => request[1] === player.id);
  if (!sent) {
    clan.joinQueue.push([player.sid, player.id]);
    const owner = findPlayerBySID(game, clan.ownerID);
    if (owner) {
      game.send(owner.id, "2", player.sid, player.name);
    }
  }
}
function decideJoinRequest(game, player, sid, join) {
  if (!player.alive || !player.isLeader) {
    return;
  }
  const target = findPlayerBySID(game, sid);
  const clan = game.tribeManager.getTribe(player.team);
  if (!clan || !target) {
    return;
  }
  const queue = clan.joinQueue.shift();
  if (!queue || queue[1] !== target.id) {
    return;
  }
  if (join && target.team == null) {
    clan.addPlayer(target);
    game.send(target.id, "3", player.team, 0);
    updateAlliancePlayers(game, clan);
  }
}
function kickFromClan(game, player, sid) {
  if (!player.alive || !player.isLeader) {
    return;
  }
  const target = findPlayerBySID(game, sid);
  if (target) {
    const tribe = game.tribeManager.getTribe(player.team);
    if (!tribe) {
      return;
    }
    tribe.removePlayer(target);
    game.send(target.id, "3", null, 0);
    game.send(target.id, "4", []);
    updateAlliancePlayers(game, tribe);
  }
}
function sendMapPing(game, player, type) {
  if (!type || !player.alive) {
    return;
  }
  if (player.team) {
    for (const target of game.players.values()) {
      if (target && target.team === player.team) {
        game.send(target.id, "9", player.x, player.y);
      }
    }
  } else {
    game.send(player.id, "9", player.x, player.y);
  }
}
function sendChat(game, player, text) {
  if (!player.alive) {
    return;
  }
  if (typeof text !== "string") {
    return;
  }
  if (player.chatCooldown > 0) {
    return;
  }
  const message = filter_chat(text);
  if (!message.length) {
    return;
  }
  player.chatCooldown = game.config.chatCooldown;
  game.broadcast("6", player.sid, message);
}
export function handlePacket(game, player, type, args = []) {
  switch (type) {
    case "0":
      pingSocketResponse(game, player);
      break;
    case "M":
      enterGame(game, player, args[0]);
      break;
    case "e":
      resetMoveDir(player);
      break;
    case "F":
      sendAtckState(player, args[0], args[1]);
      break;
    case "9":
      sendMoveDir(player, args[0]);
      break;
    case "D":
      sendDir(player, args[0]);
      break;
    case "z":
      selectToBuild(game, player, args[0], args[1]);
      break;
    case "H":
      sendUpgrade(game, player, args[0]);
      break;
    case "K":
      sendLockDirOrAutoGather(player, args[0]);
      break;
    case "c":
      storeFunction(game, player, args[0], args[1], args[2]);
      break;
    case "L":
      createAlliance(game, player, args[0]);
      break;
    case "N":
      leaveAlliance(game, player);
      break;
    case "b":
      sendJoinRequest(game, player, args[0]);
      break;
    case "P":
      decideJoinRequest(game, player, args[0], args[1]);
      break;
    case "Q":
      kickFromClan(game, player, args[0]);
      break;
    case "S":
      sendMapPing(game, player, args[0]);
      break;
    case "6":
      sendChat(game, player, args[0]);
      break;
    default:
      return false;
  }
  return true;
}