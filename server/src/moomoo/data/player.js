
import LangFilter from "bad-words";
const langFilter = new LangFilter();
const newProfane = ["jew", "black", "baby", "child", "white", "porn", "pedo", "trump", "clinton", "hitler", "nazi", "gay", "pride", "sex", "pleasure", "touch", "poo", "kids", "rape", "white power", "nigga", "nig nog", "doggy", "rapist", "boner", "nigger", "nigg", "finger", "nogger", "nagger", "nig", "fag", "gai", "pole", "stripper", "penis", "vagina", "pussy", "nazi", "hitler", "stalin", "burn", "chamber", "cock", "peen", "dick", "spick", "nieger", "die", "satan", "n|ig", "nlg", "cunt", "c0ck", "fag", "lick", "condom", "anal", "shit", "phile", "little", "kids", "free KR", "tiny", "sidney", "ass", "kill", ".io", "(dot)", "[dot]", "mini", "whiore", "whore", "faggot", "github", "1337", "666", "satan", "senpa", "discord", "d1scord", "mistik", ".io", "senpa.io", "sidney", "sid", "senpaio", "vries", "asa"];
langFilter.addWords(...newProfane);
const mathABS = Math.abs;
const mathCOS = Math.cos;
const mathSIN = Math.sin;
const mathPOW = Math.pow;
const mathSQRT = Math.sqrt;
export default function (id, sid, config, UTILS, projectileManager, objectManager, players, ais, items, hats, accessories, server, scoreCallback, iconCallback) {
  this.id = id;
  this.sid = sid;
  this.tmpScore = 0;
  this.team = null;
  this.skinIndex = 0;
  this.tailIndex = 0;
  this.hitTime = 0;
  this.tails = {};
  for (let i = 0; i < accessories.length; ++i) {
    if (accessories[i].price <= 0) {
      this.tails[accessories[i].id] = 1;
    }
  }
  this.skins = {};
  for (let i = 0; i < hats.length; ++i) {
    if (hats[i].price <= 0) {
      this.skins[hats[i].id] = 1;
    }
  }
  this.points = 0;
  this.dt = 0;
  this.hidden = false;
  this.itemCounts = {};
  this.isPlayer = true;
  this.pps = 0;
  this.moveDir = undefined;
  this.skinRot = 0;
  this.lastPing = 0;
  this.iconIndex = 0;
  this.skinColor = 0;
  this.spawn = function (moofoll) {
    this.active = true;
    this.alive = true;
    this.lockMove = false;
    this.lockDir = false;
    this.minimapCounter = 0;
    this.chatCountdown = 0;
    this.shameCount = 0;
    this.shameTimer = 0;
    this.sentTo = {};
    this.gathering = 0;
    this.autoGather = 0;
    this.animTime = 0;
    this.animSpeed = 0;
    this.mouseState = 0;
    this.buildIndex = -1;
    this.weaponIndex = 0;
    this.dmgOverTime = {};
    this.noMovTimer = 0;
    this.maxXP = 300;
    this.XP = 0;
    this.age = 1;
    this.kills = 0;
    this.upgrAge = 2;
    this.upgradePoints = 0;
    this.x = 0;
    this.y = 0;
    this.zIndex = 0;
    this.xVel = 0;
    this.yVel = 0;
    this.slowMult = 1;
    this.dir = 0;
    this.dirPlus = 0;
    this.targetDir = 0;
    this.targetAngle = 0;
    this.maxHealth = 100;
    this.health = this.maxHealth;
    this.scale = config.playerScale;
    this.speed = config.playerSpeed;
    this.resetMoveDir();
    this.resetResources(moofoll);
    this.items = [0, 3, 6, 10];
    this.weapons = [0];
    this.shootCount = 0;
    this.weaponXP = [];
    this.reloads = {};
    this.timeSpentNearVolcano = 0;
  };
  this.resetMoveDir = function () {
    this.moveDir = undefined;
  };
  this.resetResources = function (moofoll) {
    for (let i = 0; i < config.resourceTypes.length; ++i) {
      this[config.resourceTypes[i]] = moofoll ? 100 : 0;
    }
  };
  this.addItem = function (id) {
    const item = items.list[id];
    if (item) {
      for (let i = 0; i < this.items.length; ++i) {
        if (items.list[this.items[i]].group == item.group) {
          if (this.buildIndex == this.items[i]) {
            this.buildIndex = id;
          }
          this.items[i] = id;
          return true;
        }
      }
      this.items.push(id);
      return true;
    }
    return false;
  };
  this.setUserData = function (data) {
    if (data) {
      this.name = "unknown";
      let name = data.name + "";
      name = name.slice(0, config.maxNameLength);
      name = name.replace(/[^\w:\(\)\/? -]+/gmi, " ");
      name = name.replace(/[^\x00-\x7F]/g, " ");
      name = name.trim();
      let isProfane = false;
      const convertedName = name.toLowerCase().replace(/\s/g, "").replace(/1/g, "i").replace(/0/g, "o").replace(/5/g, "s");
      for (const word of langFilter.list) {
        if (convertedName.indexOf(word) != -1) {
          isProfane = true;
          break;
        }
      }
      if (name.length > 0 && !isProfane) {
        this.name = name;
      }
      this.skinColor = 0;
      if (config.skinColors[data.skin]) {
        this.skinColor = data.skin;
      }
    }
  };
  this.getData = function () {
    return [this.id, this.sid, this.name, UTILS.fixTo(this.x, 2), UTILS.fixTo(this.y, 2), UTILS.fixTo(this.dir, 3), this.health, this.maxHealth, this.scale, this.skinColor];
  };
  this.setData = function (data) {
    this.id = data[0];
    this.sid = data[1];
    this.name = data[2];
    this.x = data[3];
    this.y = data[4];
    this.dir = data[5];
    this.health = data[6];
    this.maxHealth = data[7];
    this.scale = data[8];
    this.skinColor = data[9];
  };
  let regenTimer = 0;
  this.update = function (delta) {
    if (!this.alive) {
      return;
    }
    if ((UTILS.getDistance(this.x, this.y, config.volcanoLocationX, config.volcanoLocationY) || 0) < config.volcanoAggressionRadius) {
      this.timeSpentNearVolcano += delta;
      if (this.timeSpentNearVolcano >= 1000) {
        this.changeHealth(config.volcanoDamagePerSecond, null);
        server.send(this.id, "8", Math.round(this.x), Math.round(this.y), config.volcanoDamagePerSecond, -1);
        this.timeSpentNearVolcano %= 1000;
      }
    }
    if (this.shameTimer > 0) {
      this.shameTimer -= delta;
      if (this.shameTimer <= 0) {
        this.shameTimer = 0;
        this.shameCount = 0;
      }
    }
    regenTimer -= delta;
    if (regenTimer <= 0) {
      const regenAmount = (this.skin && this.skin.healthRegen ? this.skin.healthRegen : 0) + (this.tail && this.tail.healthRegen ? this.tail.healthRegen : 0);
      if (regenAmount) {
        this.changeHealth(regenAmount, this);
      }
      if (this.dmgOverTime.dmg) {
        this.changeHealth(-this.dmgOverTime.dmg, this.dmgOverTime.doer);
        this.dmgOverTime.time -= 1;
        if (this.dmgOverTime.time <= 0) {
          this.dmgOverTime.dmg = 0;
        }
      }
      if (this.healCol) {
        this.changeHealth(this.healCol, this);
      }
      regenTimer = 1000;
    }
    if (!this.alive) {
      return;
    }
    if (this.slowMult < 1) {
      this.slowMult += delta * 0.0008;
      if (this.slowMult > 1) {
        this.slowMult = 1;
      }
    }
    this.noMovTimer += delta;
    if (this.xVel || this.yVel) {
      this.noMovTimer = 0;
    }
    if (this.lockMove) {
      this.xVel = 0;
      this.yVel = 0;
    } else {
      let speedMultiplier = (this.buildIndex >= 0 ? 0.5 : 1) * (items.weapons[this.weaponIndex].spdMult || 1) * (this.skin && this.skin.spdMult || 1) * (this.tail && this.tail.spdMult || 1) * (this.y <= config.snowBiomeTop ? this.skin && this.skin.coldM ? 1 : config.snowSpeed : 1) * this.slowMult;
      if (!this.zIndex && this.y >= config.mapScale / 2 - config.riverWidth / 2 && this.y <= config.mapScale / 2 + config.riverWidth / 2) {
        if (this.skin && this.skin.watrImm) {
          speedMultiplier *= 0.75;
          this.xVel += config.waterCurrent * 0.4 * delta;
        } else {
          speedMultiplier *= 0.33;
          this.xVel += config.waterCurrent * delta;
        }
      }
      let xDirection = this.moveDir != null ? mathCOS(this.moveDir) : 0;
      let yDirection = this.moveDir != null ? mathSIN(this.moveDir) : 0;
      const directionLength = mathSQRT(xDirection * xDirection + yDirection * yDirection);
      if (directionLength != 0) {
        xDirection /= directionLength;
        yDirection /= directionLength;
      }
      if (xDirection) {
        this.xVel += xDirection * this.speed * speedMultiplier * delta;
      }
      if (yDirection) {
        this.yVel += yDirection * this.speed * speedMultiplier * delta;
      }
    }
    this.zIndex = 0;
    this.lockMove = false;
    this.healCol = 0;
    let nearbyObjects;
    const movementDistance = UTILS.getDistance(0, 0, this.xVel * delta, this.yVel * delta);
    const collisionSteps = Math.min(4, Math.max(1, Math.round(movementDistance / 40)));
    const stepMultiplier = 1 / collisionSteps;
    const collidedObjects = {};
    for (let step = 0; step < collisionSteps; ++step) {
      if (this.xVel) {
        this.x += this.xVel * delta * stepMultiplier;
      }
      if (this.yVel) {
        this.y += this.yVel * delta * stepMultiplier;
      }
      nearbyObjects = objectManager.getGridArrays(this.x, this.y, this.scale);
      for (let gridIndex = 0; gridIndex < nearbyObjects.length; ++gridIndex) {
        for (let objectIndex = 0; objectIndex < nearbyObjects[gridIndex].length; ++objectIndex) {
          const object = nearbyObjects[gridIndex][objectIndex];
          if (!object.active || collidedObjects[object.sid]) {
            continue;
          }
          if (objectManager.checkCollision(this, object, stepMultiplier)) {
            collidedObjects[object.sid] = true;
          }
          if (!this.alive) {
            break;
          }
        }
        if (!this.alive) {
          break;
        }
      }
      if (!this.alive) {
        break;
      }
    }
    const playerIndex = players.indexOf(this);
    for (let i = playerIndex + 1; i < players.length; ++i) {
      if (players[i] != this && players[i].alive) {
        objectManager.checkCollision(this, players[i]);
      }
    }
    if (this.xVel) {
      this.xVel *= mathPOW(config.playerDecel, delta);
      if (this.xVel <= 0.01 && this.xVel >= -0.01) {
        this.xVel = 0;
      }
    }
    if (this.yVel) {
      this.yVel *= mathPOW(config.playerDecel, delta);
      if (this.yVel <= 0.01 && this.yVel >= -0.01) {
        this.yVel = 0;
      }
    }
    if (this.x - this.scale < 0) {
      this.x = this.scale;
    } else if (this.x + this.scale > config.mapScale) {
      this.x = config.mapScale - this.scale;
    }
    if (this.y - this.scale < 0) {
      this.y = this.scale;
    } else if (this.y + this.scale > config.mapScale) {
      this.y = config.mapScale - this.scale;
    }
    if (this.buildIndex < 0) {
      if (this.reloads[this.weaponIndex] > 0) {
        this.reloads[this.weaponIndex] -= delta;
        this.gathering = this.mouseState;
      } else if (this.gathering || this.autoGather) {
        let canAttack = true;
        const weapon = items.weapons[this.weaponIndex];
        if (weapon.gather != null) {
          this.gather(players);
        } else if (weapon.projectile != null && this.hasRes(weapon, this.skin ? this.skin.projCost : 0)) {
          this.useRes(weapon, this.skin ? this.skin.projCost : 0);
          this.noMovTimer = 0;
          const projectileIndex = weapon.projectile;
          const projectileOffset = this.scale * 2;
          const attackMultiplier = this.skin && this.skin.aMlt ? this.skin.aMlt : 1;
          if (weapon.rec) {
            this.xVel -= weapon.rec * mathCOS(this.dir);
            this.yVel -= weapon.rec * mathSIN(this.dir);
          }
          projectileManager.addProjectile(this.x + projectileOffset * mathCOS(this.dir), this.y + projectileOffset * mathSIN(this.dir), this.dir, items.projectiles[projectileIndex].range * attackMultiplier, items.projectiles[projectileIndex].speed * attackMultiplier, projectileIndex, this, null, this.zIndex);
        } else {
          canAttack = false;
        }
        this.gathering = this.mouseState;
        if (canAttack) {
          this.reloads[this.weaponIndex] = weapon.speed * (this.skin && this.skin.atkSpd || 1);
        }
      }
    }
  };
  this.addWeaponXP = function (amount) {
    this.weaponXP[this.weaponIndex] ||= 0;
    this.weaponXP[this.weaponIndex] += amount;
  };
  this.earnXP = function (amount) {
    if (this.age < config.maxAge) {
      this.XP += amount;
      if (this.XP >= this.maxXP) {
        if (this.age < config.maxAge) {
          this.age++;
          this.XP = 0;
          this.maxXP *= 1.2;
        } else {
          this.XP = this.maxXP;
        }
        this.upgradePoints++;
        server.send(this.id, "U", this.upgradePoints, this.upgrAge);
        server.send(this.id, "T", this.XP, UTILS.fixTo(this.maxXP, 1), this.age);
      } else {
        server.send(this.id, "T", this.XP);
      }
    }
  };
  this.changeHealth = function (amount, doer) {
    if (amount > 0 && this.health >= this.maxHealth) {
      return false;
    }
    if (amount < 0 && this.skin) {
      amount *= this.skin.dmgMult || 1;
    }
    if (amount < 0 && this.tail) {
      amount *= this.tail.dmgMult || 1;
    }
    if (amount < 0) {
      this.hitTime = Date.now();
    }
    this.health += amount;
    if (this.health > this.maxHealth) {
      amount -= this.health - this.maxHealth;
      this.health = this.maxHealth;
    }
    if (this.health <= 0) {
      this.kill(doer);
    }
    for (let i = 0; i < players.length; ++i) {
      if (this.sentTo[players[i].id]) {
        server.send(players[i].id, "O", this.sid, this.health);
      }
    }
    if (doer && doer.canSee(this) && (doer != this || !(amount < 0))) {
      server.send(doer.id, "8", Math.round(this.x), Math.round(this.y), Math.round(-amount), 1);
    }
    return true;
  };
  this.kill = function (doer) {
    if (doer && doer.alive) {
      doer.kills++;
      if (doer.skin && doer.skin.goldSteal) {
        scoreCallback(doer, Math.round(this.points / 2));
      } else {
        scoreCallback(doer, Math.round(this.age * 100 * (doer.skin && doer.skin.kScrM ? doer.skin.kScrM : 1)));
      }
      server.send(doer.id, "N", "kills", doer.kills, 1);
    }
    this.alive = false;
    server.send(this.id, "P");
    iconCallback();
  };
  this.addResource = function (type, amount, auto) {
    if (!auto && amount > 0) {
      this.addWeaponXP(amount);
    }
    if (type == 3) {
      scoreCallback(this, amount, true);
    } else {
      this[config.resourceTypes[type]] += amount;
      server.send(this.id, "N", config.resourceTypes[type], this[config.resourceTypes[type]], 1);
    }
  };
  this.changeItemCount = function (index, amount) {
    this.itemCounts[index] = this.itemCounts[index] || 0;
    this.itemCounts[index] += amount;
    server.send(this.id, "S", index, this.itemCounts[index]);
  };
  this.buildItem = function (item) {
    const placementDistance = this.scale + item.scale + (item.placeOffset || 0);
    const placementX = this.x + placementDistance * mathCOS(this.dir);
    const placementY = this.y + placementDistance * mathSIN(this.dir);
    if (this.canBuild(item) && (!item.consume || !this.skin || !this.skin.noEat) && (item.consume || objectManager.checkItemLocation(placementX, placementY, item.scale, 0.6, item.id, false, this))) {
      let success = false;
      if (item.consume) {
        if (this.hitTime) {
          const timeSinceHit = Date.now() - this.hitTime;
          this.hitTime = 0;
          if (timeSinceHit <= 120) {
            this.shameCount++;
            if (this.shameCount >= 8) {
              this.shameTimer = 30000;
              this.shameCount = 0;
            }
          } else {
            this.shameCount -= 2;
            if (this.shameCount <= 0) {
              this.shameCount = 0;
            }
          }
        }
        if (this.shameTimer <= 0) {
          success = item.consume(this);
        }
      } else {
        success = true;
        if (item.group.limit) {
          this.changeItemCount(item.group.id, 1);
        }
        if (item.pps) {
          this.pps += item.pps;
        }
        objectManager.add(objectManager.objects.length, placementX, placementY, this.dir, item.scale, item.type, item, false, this);
      }
      if (success) {
        this.useRes(item);
        this.buildIndex = -1;
      }
    }
  };
  this.hasRes = function (item, multiplier) {
    for (let i = 0; i < item.req.length;) {
      if (this[item.req[i]] < Math.round(item.req[i + 1] * (multiplier || 1))) {
        return false;
      }
      i += 2;
    }
    return true;
  };
  this.useRes = function (item, multiplier) {
    if (!config.inSandbox) {
      for (let i = 0; i < item.req.length;) {
        this.addResource(
          config.resourceTypes.indexOf(item.req[i]),
          -Math.round(item.req[i + 1] * (multiplier || 1))
        );
        i += 2;
      }
    }
  };
  this.canBuild = function (item) {
    const group = item.group;
    const limit = config.inSandbox
      ? group.sandboxLimit || (group.limit ? Math.max(group.limit * 3, 99) : 0)
      : group.limit;
    if (limit && (this.itemCounts[group.id] || 0) >= limit) {
      return false;
    }
    return config.inSandbox || this.hasRes(item);
  };
  this.gather = function () {
    this.noMovTimer = 0;
    this.slowMult -= items.weapons[this.weaponIndex].hitSlow || 0.3;
    if (this.slowMult < 0) {
      this.slowMult = 0;
    }
    const variant = config.fetchVariant(this);
    const applyPoison = variant.poison;
    const variantDamage = variant.val;
    const hitObjects = {};
    let distance;
    let direction;
    let target;
    let hitSomething;
    const nearbyObjects = objectManager.getGridArrays(this.x, this.y, items.weapons[this.weaponIndex].range);
    for (let gridIndex = 0; gridIndex < nearbyObjects.length; ++gridIndex) {
      for (let objectIndex = 0; objectIndex < nearbyObjects[gridIndex].length; ++objectIndex) {
        target = nearbyObjects[gridIndex][objectIndex];
        if (!target.active || target.dontGather || hitObjects[target.sid] || !target.visibleToPlayer(this)) {
          continue;
        }
        distance = UTILS.getDistance(this.x, this.y, target.x, target.y) - target.scale;
        if (distance > items.weapons[this.weaponIndex].range) {
          continue;
        }
        direction = UTILS.getDirection(target.x, target.y, this.x, this.y);
        if (UTILS.getAngleDist(direction, this.dir) > config.gatherAngle) {
          continue;
        }
        hitObjects[target.sid] = 1;
        if (target.name === "volcano" || target.type === 4) {
          this.hitVolcano(items.weapons[this.weaponIndex].gather);
          if (this.skin && this.skin.extraGold) {
            this.addResource(3, 1);
          }
        } else if (target.health) {
          if (target.changeHealth(-items.weapons[this.weaponIndex].dmg * variantDamage * (items.weapons[this.weaponIndex].sDmg || 1) * (this.skin && this.skin.bDmg ? this.skin.bDmg : 1), this)) {
            for (let i = 0; i < target.req.length;) {
              this.addResource(config.resourceTypes.indexOf(target.req[i]), target.req[i + 1]);
              i += 2;
            }
            objectManager.disableObj(target);
          }
        } else {
          this.earnXP(items.weapons[this.weaponIndex].gather * 4);

          const amount = items.weapons[this.weaponIndex].gather + (target.type == 3 ? 4 : 0);

          this.addResource(target.type, amount);

          if (this.skin && this.skin.extraGold) {
            this.addResource(3, 1);
          }
        }
        hitSomething = true;
        objectManager.hitObj(target, direction);
      }
    }
    for (let i = 0; i < players.length + ais.length; ++i) {
      target = players[i] || ais[i - players.length];
      if (target != this && target.alive && (!target.team || target.team != this.team)) {
        distance = UTILS.getDistance(this.x, this.y, target.x, target.y) - target.scale * 1.8;
        if (distance > items.weapons[this.weaponIndex].range) {
          continue;
        }
        direction = UTILS.getDirection(target.x, target.y, this.x, this.y);
        if (UTILS.getAngleDist(direction, this.dir) > config.gatherAngle) {
          continue;
        }
        let stealAmount = items.weapons[this.weaponIndex].steal;
        if (stealAmount && target.addResource) {
          stealAmount = Math.min(target.points || 0, stealAmount);
          this.addResource(3, stealAmount);
          target.addResource(3, -stealAmount);
        }
        let damageMultiplier = variantDamage;
        if (target.weaponIndex != null && items.weapons[target.weaponIndex].shield && UTILS.getAngleDist(direction + Math.PI, target.dir) <= config.shieldAngle) {
          damageMultiplier = items.weapons[target.weaponIndex].shield;
        }
        const baseDamage = items.weapons[this.weaponIndex].dmg;
        const damage = baseDamage * (this.skin && this.skin.dmgMultO ? this.skin.dmgMultO : 1) * (this.tail && this.tail.dmgMultO ? this.tail.dmgMultO : 1);
        const knockback = (target.weightM || 1) * 0.3 + (items.weapons[this.weaponIndex].knock || 0);
        target.xVel += knockback * mathCOS(direction);
        target.yVel += knockback * mathSIN(direction);
        if (this.skin && this.skin.healD) {
          this.changeHealth(damage * damageMultiplier * this.skin.healD, this);
        }
        if (this.tail && this.tail.healD) {
          this.changeHealth(damage * damageMultiplier * this.tail.healD, this);
        }
        if (target.skin && target.skin.dmg) {
          this.changeHealth(-baseDamage * target.skin.dmg, target);
        }
        if (target.tail && target.tail.dmg) {
          this.changeHealth(-baseDamage * target.tail.dmg, target);
        }
        if (target.dmgOverTime && this.skin && this.skin.poisonDmg && (!target.skin || !target.skin.poisonRes)) {
          target.dmgOverTime.dmg = this.skin.poisonDmg;
          target.dmgOverTime.time = this.skin.poisonTime || 1;
          target.dmgOverTime.doer = this;
        }
        if (target.dmgOverTime && applyPoison && (!target.skin || !target.skin.poisonRes)) {
          target.dmgOverTime.dmg = 5;
          target.dmgOverTime.time = 5;
          target.dmgOverTime.doer = this;
        }
        if (target.skin && target.skin.dmgK) {
          this.xVel -= target.skin.dmgK * mathCOS(direction);
          this.yVel -= target.skin.dmgK * mathSIN(direction);
        }
        target.changeHealth(-damage * damageMultiplier, this, this);
      }
    }
    this.sendAnimation(hitSomething ? 1 : 0);
  };
  this.hitVolcano = function (gather) {
    const amount = 5 + Math.round(gather / 3.5);
    this.addResource(2, amount);
    this.addResource(3, amount);
  };
  this.sendAnimation = function (hit) {
    for (let i = 0; i < players.length; ++i) {
      if (this.sentTo[players[i].id] && this.canSee(players[i])) {
        server.send(players[i].id, "K", this.sid, hit ? 1 : 0, this.weaponIndex);
      }
    }
  };
  let animationRatio = 0;
  let animationIndex = 0;
  this.animate = function (delta) {
    if (this.animTime > 0) {
      this.animTime -= delta;
      if (this.animTime <= 0) {
        this.animTime = 0;
        this.dirPlus = 0;
        animationRatio = 0;
        animationIndex = 0;
      } else if (animationIndex === 0) {
        animationRatio += delta / (this.animSpeed * config.hitReturnRatio);
        this.dirPlus = UTILS.lerp(0, this.targetAngle, Math.min(1, animationRatio));
        if (animationRatio >= 1) {
          animationRatio = 1;
          animationIndex = 1;
        }
      } else {
        animationRatio -= delta / (this.animSpeed * (1 - config.hitReturnRatio));
        this.dirPlus = UTILS.lerp(0, this.targetAngle, Math.max(0, animationRatio));
      }
    }
  };
  this.startAnim = function (didHit, weaponIndex) {
    this.animTime = this.animSpeed = items.weapons[weaponIndex].speed;
    this.targetAngle = didHit ? -config.hitAngle : -Math.PI;
    animationRatio = 0;
    animationIndex = 0;
  };
  this.canSee = function (other) {
    if (!other) {
      return false;
    }
    if (other.skin && other.skin.invisTimer && other.noMovTimer >= other.skin.invisTimer) {
      return false;
    }
    const distanceX = mathABS(other.x - this.x) - other.scale;
    const distanceY = mathABS(other.y - this.y) - other.scale;
    return distanceX <= config.maxScreenWidth / 2 * 1.3 && distanceY <= config.maxScreenHeight / 2 * 1.3;
  };
}
