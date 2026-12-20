import process from 'process';
const maxScreenWidth = 1920;
const maxScreenHeight = 1080;
const serverUpdateRate = 9;
const maxPlayers = process && process.argv.indexOf("--largeserver") != -1 ? 80 : 40;
const maxPlayersHard = maxPlayers + 10;
const collisionDepth = 6;
const minimapRate = 3000;
const colGrid = 10;
const clientSendRate = 5;
const healthBarWidth = 50;
const healthBarPad = 4.5;
const iconPadding = 15;
const iconPad = 0.9;
const deathFadeout = 3000;
const crownIconScale = 60;
const crownPad = 35;
const chatCountdown = 3000;
const chatCooldown = 500;
const inSandbox = process && {}.IS_SANDBOX;
const maxAge = 100;
const gatherAngle = Math.PI / 2.6;
const gatherWiggle = 10;
const hitReturnRatio = 0.25;
const hitAngle = Math.PI / 2;
const playerScale = 35;
const playerSpeed = 0.0016;
const playerDecel = 0.993;
const nameY = 34;
const skinColors = ["#bf8f54", "#cbb091", "#896c4b", "#fadadc", "#ececec", "#c37373", "#4c4c4c", "#ecaff7", "#738cc3", "#8bc373"];
const animalCount = 7;
const aiTurnRandom = 0.06;
const cowNames = ["Sid", "Steph", "Bmoe", "Romn", "Jononthecool", "Fiona", "Vince", "Nathan", "Nick", "Flappy", "Ronald", "Otis", "Pepe", "Mc Donald", "Theo", "Fabz", "Oliver", "Jeff", "Jimmy", "Helena", "Reaper", "Ben", "Alan", "Naomi", "XYZ", "Clever", "Jeremy", "Mike", "Destined", "Stallion", "Allison", "Meaty", "Sophia", "Vaja", "Joey", "Pendy", "Murdoch", "Theo", "Jared", "July", "Sonia", "Mel", "Dexter", "Quinn", "Milky"];
const shieldAngle = Math.PI / 3;
const weaponVariants = [{
    id: 0,
    src: "",
    xp: 0,
    val: 1
}, {
    id: 1,
    src: "_g",
    xp: 3000,
    val: 1.1
}, {
    id: 2,
    src: "_d",
    xp: 7000,
    val: 1.18
}, {
    id: 3,
    src: "_r",
    poison: true,
    xp: 12000,
    val: 1.18
}];
const fetchVariant = function (e) {
    const t = e.weaponXP[e.weaponIndex] || 0;
    for (let i = weaponVariants.length - 1; i >= 0; --i) {
        if (t >= weaponVariants[i].xp) {
            return weaponVariants[i];
        }
    }
};
const resourceTypes = ["wood", "food", "stone", "points"];
const areaCount = 7;
const treesPerArea = 9;
const bushesPerArea = 3;
const totalRocks = 32;
const goldOres = 7;
const riverWidth = 724;
const riverPadding = 114;
const waterCurrent = 0.0011;
const waveSpeed = 0.0001;
const waveMax = 1.3;
const treeScales = [150, 160, 165, 175];
const bushScales = [80, 85, 95];
const rockScales = [80, 85, 90];
const snowBiomeTop = 2400;
const snowSpeed = 0.75;
const maxNameLength = 15;
const mapScale = 14400;
const mapPingScale = 40;
const mapPingTime = 2200;
const MAX_ATTACK = 0.6;
const MAX_SPAWN_DELAY = 1;
const MAX_SPEED = 0.3;
const MAX_TURN_SPEED = 0.3;
const DAY_INTERVAL = 1440000;
const volcanoScale = 320;
const innerVolcanoScale = 100;
const volcanoAnimalStrength = 2;
const volcanoAnimationDuration = 3200;
const volcanoAggressionRadius = 1440;
const volcanoAggressionPercentage = 0.2;
const volcanoDamagePerSecond = -1;
const volcanoLocationX = mapScale - volcanoScale - 120;
const volcanoLocationY = mapScale - volcanoScale - 120;

const config = {
    maxScreenWidth: maxScreenWidth,
    maxScreenHeight: maxScreenHeight,
    serverUpdateRate: serverUpdateRate,
    maxPlayers: maxPlayers,
    maxPlayersHard: maxPlayersHard,
    collisionDepth: collisionDepth,
    minimapRate: minimapRate,
    colGrid: colGrid,
    clientSendRate: clientSendRate,
    healthBarWidth: healthBarWidth,
    healthBarPad: healthBarPad,
    iconPadding: iconPadding,
    iconPad: iconPad,
    deathFadeout: deathFadeout,
    crownIconScale: crownIconScale,
    crownPad: crownPad,
    chatCountdown: chatCountdown,
    chatCooldown: chatCooldown,
    inSandbox: inSandbox,
    maxAge: maxAge,
    gatherAngle: gatherAngle,
    gatherWiggle: gatherWiggle,
    hitReturnRatio: hitReturnRatio,
    hitAngle: hitAngle,
    playerScale: playerScale,
    playerSpeed: playerSpeed,
    playerDecel: playerDecel,
    nameY: nameY,
    skinColors: skinColors,
    animalCount: animalCount,
    aiTurnRandom: aiTurnRandom,
    cowNames: cowNames,
    shieldAngle: shieldAngle,
    weaponVariants: weaponVariants,
    fetchVariant: fetchVariant,
    resourceTypes: resourceTypes,
    areaCount: areaCount,
    treesPerArea: treesPerArea,
    bushesPerArea: bushesPerArea,
    totalRocks: totalRocks,
    goldOres: goldOres,
    riverWidth: riverWidth,
    riverPadding: riverPadding,
    waterCurrent: waterCurrent,
    waveSpeed: waveSpeed,
    waveMax: waveMax,
    treeScales: treeScales,
    bushScales: bushScales,
    rockScales: rockScales,
    snowBiomeTop: snowBiomeTop,
    snowSpeed: snowSpeed,
    maxNameLength: maxNameLength,
    mapScale: mapScale,
    mapPingScale: mapPingScale,
    mapPingTime: mapPingTime,
    volcanoScale: volcanoScale,
    innerVolcanoScale: innerVolcanoScale,
    volcanoAnimalStrength: volcanoAnimalStrength,
    volcanoAnimationDuration: volcanoAnimationDuration,
    volcanoAggressionRadius: volcanoAggressionRadius,
    volcanoAggressionPercentage: volcanoAggressionPercentage,
    volcanoDamagePerSecond: volcanoDamagePerSecond,
    volcanoLocationX: volcanoLocationX,
    volcanoLocationY: volcanoLocationY,
    MAX_ATTACK: MAX_ATTACK,
    MAX_SPAWN_DELAY: MAX_SPAWN_DELAY,
    MAX_SPEED: MAX_SPEED,
    MAX_TURN_SPEED: MAX_TURN_SPEED,
    DAY_INTERVAL: DAY_INTERVAL
};
export default config;