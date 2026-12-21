import io from "./src/js/data/io-client.js";
import config from "./src/js/config.js";
import UTILS from "./src/js/libs/utils.js";
import TextManager from "./src/js/libs/animText.js";
import SoundManager from "./src/js/libs/soundManager.js";
import ObjectManager from "./src/js/data/objectManager.js";
import ProjectileManager from "./src/js/data/projectileManager.js";
import AiManager from "./src/js/data/aiManager.js";
import Ai from "./src/js/data/ai.js";
import GameObject from "./src/js/data/gameObject.js";
import items from "./src/js/data/items.js";
import Player from "./src/js/data/player.js";
import store from "./src/js/data/store.js";
import Projectile from "./src/js/data/projectile.js";
import VultrClient from "./vultr/vultrClient.js";
import mithril from "mithril";
import nipplejs from "nipplejs";
const mobileControls = using => {
    if (usingTouch) {
        return;
    }
    usingTouch = true;
    const movementZone = document.getElementById("touch-controls-left");
    const movementJoystick = nipplejs.create({
        zone: movementZone
    });
    movementJoystick.on("start", using.onStartMoving);
    movementJoystick.on("end", using.onStopMoving);
    movementJoystick.on("move", using.onRotateMoving);
    const attackZone = document.getElementById("touch-controls-right");
    const attackJoystick = nipplejs.create({
        zone: attackZone
    });
    attackJoystick.on("start", using.onStartAttacking);
    attackJoystick.on("end", using.onStopAttacking);
    attackJoystick.on("move", using.onRotateAttacking);
    movementZone.style.display = "block";
    attackZone.style.display = "block";
};
const TouchControls = {
    enable: mobileControls,
    enabled: setUsingTouch
};
import "altcha";
window.loadedScript = true;
const apiTarget = new URLSearchParams(location.search).get("") || "moomoo.io";
const isSandbox = apiTarget === "sandbox.moomoo.io";
const isDev = apiTarget === "dev.moomoo.io";
const textManager = new TextManager();
let $altchaPayload;
const serversUrl = `/api?=${apiTarget}/servers`;
const vultrClient = new VultrClient("localhost", 8000, config.maxPlayers, 5, false, apiTarget);
vultrClient.debugLog = false;
const volcano = {
    animationTime: 0,
    land: null,
    lava: null,
    x: config.volcanoLocationX,
    y: config.volcanoLocationY
};
function isMobileDevice() {
    let mobile = false;
    (function (t) {
        if (/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino|android|ipad|playbook|silk/i.test(t) || /1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(t.substr(0, 4))) {
            mobile = true;
        }
    })(navigator.userAgent || navigator.vendor || window.opera);
    return mobile;
}
const Mobile = isMobileDevice();
let connected = false;
let startedConnecting = false;
function connectSocketIfReady() {
    if (!captchaReady && !startedConnecting) {
        startedConnecting = true;
        if ($altchaPayload) {
            connectSocket("alt:" + $altchaPayload);
        } else {
            connectSocket();
        }
    }
}
let ignoreCallback = false;
function connectSocket(token) {
    vultrClient.start(selectedServer, function () {
        const wsAddress = new URL("wss://localhost:8080/");
        wsAddress.searchParams.set("", apiTarget);
        wsAddress.searchParams.set("server", selectedServer);
        if (token) {
            wsAddress.searchParams.set("token", token);
        }
        io.connect(wsAddress.toString(), function (error) {
            if (ignoreCallback) {
                ignoreCallback = false;
                return;
            }

            pingSocket();

            if (error) {
                disconnect(error);
            } else {
                connected = true;
                enterGame();
            }
        }, {
            A: setInitData,
            B: disconnect,
            C: setupGame,
            D: addPlayer,
            E: removePlayer,
            a: updatePlayers,
            G: updateLeaderboard,
            H: loadGameObject,
            I: loadAI,
            J: animateAI,
            K: gatherAnimation,
            L: wiggleGameObject,
            M: shootTurret,
            N: updatePlayerValue,
            O: updateHealth,
            P: killPlayer,
            Q: killObject,
            R: killObjects,
            S: updateItemCounts,
            T: updateAge,
            U: updateUpgrades,
            V: updateItems,
            X: addProjectile,
            Y: remProjectile,
            Z: serverShutdownNotice,
            g: addAlliance,
            1: deleteAlliance,
            2: allianceNotification,
            3: setPlayerTeam,
            4: setAlliancePlayers,
            5: updateStoreItems,
            6: receiveChat,
            7: updateMinimap,
            8: showText,
            9: pingMap,
            0: pingSocketResponse
        });
    }, function (error) {
        console.error("Vultr error:", error);
        alert(`Error: ${error}`);
        disconnect("disconnected");
    }, false);
}
function socketReady() {
    return io.connected;
}
function joinParty() {
    var key = prompt("party key", selectedServer);
    if (key) {
        window.onbeforeunload = undefined;
        window.location.href = `/?=${apiTarget}&server=${key}`;
    }
}
const Sound = new SoundManager(config, UTILS);
const mathPI = Math.PI;
const mathPI2 = mathPI * 2;
Math.lerpAngle = function (value1, value2, amount) {
    var difference = Math.abs(value2 - value1);
    if (difference > mathPI) {
        if (value1 > value2) {
            value2 += mathPI2;
        } else {
            value1 += mathPI2;
        }
    }
    var value = value2 + (value1 - value2) * amount;
    if (value >= 0 && value <= mathPI2) {
        return value;
    }
    return value % mathPI2;
};
CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    if (w < r * 2) {
        r = w / 2;
    }
    if (h < r * 2) {
        r = h / 2;
    }
    if (r < 0) {
        r = 0;
    }
    this.beginPath();
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
    return this;
};
var canStore;
if (typeof Storage !== "undefined") {
    canStore = true;
}
function saveVal(name, val) {
    if (canStore) {
        localStorage.setItem(name, val);
    }
}
function deleteVal(name) {
    if (canStore) {
        localStorage.removeItem(name);
    }
}
function getSavedVal(name) {
    if (canStore) {
        return localStorage.getItem(name);
    }
    return null;
}
let moofoll = ["1", "true"].includes(getSavedVal("moofoll"));

function follmoo() {
    moofoll = true;
    saveVal("moofoll", "1");
}
let useNativeResolution;
let showPing;
let pixelDensity = 1;
let delta;
let now;
let lastSent;
let lastUpdate = Date.now();
var keys;
var attackState;
let ais = [];
let players = [];
let alliances = [];
let gameObjects = [];
let projectiles = [];
var projectileManager = new ProjectileManager(Projectile, projectiles, players, ais, objectManager, items, config, UTILS);
var aiManager = new AiManager(ais, Ai, players, items, null, config, UTILS);
let player;
let playerSID;
let tmpObj;
let waterMult = 1;
let waterPlus = 0;
let mouseX = 0;
let mouseY = 0;
let camX;
let camY;
let tmpDir;
let skinColor = 0;
let maxScreenWidth = config.maxScreenWidth;
let maxScreenHeight = config.maxScreenHeight;
let screenWidth;
let screenHeight;
let inGame = false;
const mainMenu = document.getElementById("mainMenu");
const enterGameButton = document.getElementById("enterGame");
const promoImageButton = document.getElementById("promoImg");
const partyButton = document.getElementById("partyButton");
const joinPartyButton = document.getElementById("joinPartyButton");
const settingsButton = document.getElementById("settingsButton");
const settingsButtonTitle = settingsButton.getElementsByTagName("span")[0];
const allianceButton = document.getElementById("allianceButton");
const storeButton = document.getElementById("storeButton");
const chatButton = document.getElementById("chatButton");
const gameCanvas = document.getElementById("gameCanvas");
const mainContext = gameCanvas.getContext("2d");
const serverBrowser = document.getElementById("serverBrowser");
const nativeResolutionCheckbox = document.getElementById("nativeResolution");
const showPingCheckbox = document.getElementById("showPing");
const playMusicCheckbox = document.getElementById("playMusic");
const pingDisplay = document.getElementById("pingDisplay");
const shutdownDisplay = document.getElementById("shutdownDisplay");
const menuCardHolder = document.getElementById("menuCardHolder");
const guideCard = document.getElementById("guideCard");
const loadingText = document.getElementById("loadingText");
const gameUI = document.getElementById("gameUI");
const actionBar = document.getElementById("actionBar");
const scoreDisplay = document.getElementById("scoreDisplay");
const foodDisplay = document.getElementById("foodDisplay");
const woodDisplay = document.getElementById("woodDisplay");
const stoneDisplay = document.getElementById("stoneDisplay");
const killCounter = document.getElementById("killCounter");
const leaderboardData = document.getElementById("leaderboardData");
const nameInput = document.getElementById("nameInput");
const itemInfoHolder = document.getElementById("itemInfoHolder");
const ageText = document.getElementById("ageText");
const ageBarBody = document.getElementById("ageBarBody");
const upgradeHolder = document.getElementById("upgradeHolder");
const upgradeCounter = document.getElementById("upgradeCounter");
const allianceMenu = document.getElementById("allianceMenu");
const allianceHolder = document.getElementById("allianceHolder");
const allianceManager = document.getElementById("allianceManager");
const mapDisplay = document.getElementById("mapDisplay");
const diedText = document.getElementById("diedText");
const skinColorHolder = document.getElementById("skinColorHolder");
const mapContext = mapDisplay.getContext("2d");
mapDisplay.width = 300;
mapDisplay.height = 300;
const storeMenu = document.getElementById("storeMenu");
const storeHolder = document.getElementById("storeHolder");
const noticationDisplay = document.getElementById("noticationDisplay");
const hats = store.hats;
const accessories = store.accessories;
var objectManager = new ObjectManager(GameObject, gameObjects, UTILS, config);
const outlineColor = "#525252";
const darkOutlineColor = "#3d3f42";
const outlineWidth = 5.5;
let fullDay = config.DAY_INTERVAL / 24;
let halfDay = config.DAY_INTERVAL / 2;
function setInitData(data) {
    alliances = data.teams;
}
let didLoad = false;
var captchaReady = false;
  let inWindow = true;
window.onblur = function () {
    didLoad = false;
    inWindow = false;
};
window.onfocus = function () {
    didLoad = true;
    inWindow = true;
    if (player && player.alive) {
        resetMoveDir();
    }
};
window.captchaCallbackHook = function () {
    captchaReady = true;
};
if (window.captchaCallbackComplete) {
    window.captchaCallbackHook();
}
window.addEventListener("keydown", function (e) {
    if (e.keyCode == 32 && e.target == document.body) {
        e.preventDefault();
    }
});
gameCanvas.oncontextmenu = function () {
    return false;
};
["touch-controls-left", "touch-controls-right", "touch-controls-fullscreen", "storeMenu"].forEach(e => {
    if (document.getElementById(e)) {
        document.getElementById(e).oncontextmenu = function (t) {
            t.preventDefault();
        };
    }
});
function disconnect(reason) {
    connected = false;
    io.close();
    showLoadingText(reason);
}
function showLoadingText(text, reload) {
    mainMenu.style.display = "block";
    gameUI.style.display = "none";
    menuCardHolder.style.display = "none";
    diedText.style.display = "none";
    loadingText.style.display = "block";
    loadingText.innerHTML = text + (reload ? "<a href='javascript:window.location.href=window.location.href' class='ytLink'>reload</a>" : "");
}
function startGame() {
    pingDisplay.hidden = true;
    loadingText.style.display = "none";
    mainMenu.style.display = "block";
    menuCardHolder.style.display = "block";
    prepareUI();
    bindEvents();
    loadIcons();
    loadingText.style.display = "none";
    menuCardHolder.style.display = "block";
    let name = getSavedVal("moo_name") || "";
    nameInput.value = name || "";
}
function onAltchaStateChange(event) {
    if (event?.detail?.state === "verified") {
        $altchaPayload = event.detail.payload;
        enterGameButton.classList.remove("disabled");
    }
}
window.addEventListener("load", () => {
    const altchaWidget = document.getElementById("altcha");
    if (altchaWidget != null) {
        altchaWidget.addEventListener("statechange", onAltchaStateChange);
    }
});
function bindEvents() {
    enterGameButton.onclick = UTILS.checkTrusted(function () {
        if (!enterGameButton.classList.contains("disabled")) {
            showLoadingText("Connecting...");
            if (socketReady()) {
                enterGame();
            } else {
                connectSocketIfReady();
            }
        }
    });
    UTILS.hookTouchEvents(enterGameButton);
    if (promoImageButton) {
        promoImageButton.onclick = UTILS.checkTrusted(function () {
            openLink("https://krunker.io/?play=SquidGame_KB");
        });
        UTILS.hookTouchEvents(promoImageButton);
    }
    if (joinPartyButton) {
        joinPartyButton.onclick = UTILS.checkTrusted(function () {
            setTimeout(function () {
                joinParty();
            }, 10);
        });
        UTILS.hookTouchEvents(joinPartyButton);
    }
    settingsButton.onclick = UTILS.checkTrusted(function () {
        toggleSettings();
    });
    UTILS.hookTouchEvents(settingsButton);
    allianceButton.onclick = UTILS.checkTrusted(function () {
        toggleAllianceMenu();
    });
    UTILS.hookTouchEvents(allianceButton);
    storeButton.onclick = UTILS.checkTrusted(function () {
        toggleStoreMenu();
    });
    UTILS.hookTouchEvents(storeButton);
    chatButton.onclick = UTILS.checkTrusted(function () {
        toggleChat();
    });
    UTILS.hookTouchEvents(chatButton);
    mapDisplay.onclick = UTILS.checkTrusted(function () {
        sendMapPing();
    });
    UTILS.hookTouchEvents(mapDisplay);
}
let selectedServer;
const serverBrowserComponent = {
    view: () => {
        if (!vultrClient.servers) {
            return;
        }
        let totalPlayers = 0;
        const regionGroups = Object.keys(vultrClient.servers).map(regionKey => {
            const regionName = vultrClient.regionInfo[regionKey]?.name || vultrClient.servers[regionKey][0]?.regionName || regionKey;
            let regionPlayers = 0;
            const serverOptions = vultrClient.servers[regionKey].map(server => {
                regionPlayers += server.playerCount;
                const isSelected = server.selected;
                let label = `${server.name} [${Math.min(server.playerCount, server.playerCapacity)}/${server.playerCapacity}]`;
                if (server.ping && server.pings?.length >= 2) {
                    label += ` [${Math.floor(server.ping)}ms]`;
                } else if (!isSelected) {
                    label += " [?]";
                }
                const optionAttrs = {
                    value: `${regionKey}:${server.name}`
                };
                if (isSelected) {
                    selectedServer = `${regionKey}:${server.name}`;
                    optionAttrs.selected = true;
                }
                return mithril("option", optionAttrs, label);
            });
            totalPlayers += regionPlayers;
            return [mithril("option[disabled]", `${regionName} - ${regionPlayers} players`), serverOptions, mithril("option[disabled]")];
        });
        return mithril("select", {
            value: selectedServer,
            onfocus: () => {
                window.blockRedraw = true;
            },
            onblur: () => {
                window.blockRedraw = false;
            },
            onchange: onServerChange
        }, [regionGroups, mithril("option[disabled]", `All Servers - ${totalPlayers} players`)]);
    }
};
mithril.mount(serverBrowser, serverBrowserComponent);
const altServerURL = apiTarget === "sandbox.moomoo.io"
    ? "/?=moomoo.io"
    : "/?=sandbox.moomoo.io";
const altServerText = apiTarget == "sandbox.moomoo.io" ? "Back to MooMoo" : "Try the sandbox";
document.getElementById("altServer").innerHTML = `
    <a href="${altServerURL}">
        ${altServerText}
        <i class="material-icons" style="font-size:10px;vertical-align:middle">arrow_forward_ios</i>
    </a>
`;
const loadServers = async () => {
    try {
        const response = await fetch(serversUrl);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${await response.text()}`);
        }
        const servers = await response.json();
        await vultrClient.processServers(servers);
    } catch (error) {
        console.error("Failed to load server data:", error);
        throw error;
    }
};
const startServerMenu = () => loadServers().then(startGame).catch(error => {
    console.error("Failed to load.", error);
    console.error(error.stack);
});
startServerMenu();
const onServerChange = (event) => {
    window.blockRedraw = false;
    const [region, name] = event.target.value.split(":");
    vultrClient.switchServer(region, name);
};
const preContentContainer = document.getElementById("pre-content-container");
function showItemInfo(item, isWeapon, isStoreItem) {
    if (player && item) {
        UTILS.removeAllChildren(itemInfoHolder);
        itemInfoHolder.classList.add("visible");
        UTILS.generateElement({
            id: "itemInfoName",
            text: UTILS.capitalizeFirst(item.name),
            parent: itemInfoHolder
        });
        UTILS.generateElement({
            id: "itemInfoDesc",
            text: item.desc,
            parent: itemInfoHolder
        });
        if (!isStoreItem) {
            if (isWeapon) {
                UTILS.generateElement({
                    class: "itemInfoReq",
                    text: item.type ? "secondary" : "primary",
                    parent: itemInfoHolder
                });
            } else {
                for (let i = 0; i < item.req.length; i += 2) {
                    UTILS.generateElement({
                        class: "itemInfoReq",
                        html: item.req[i] + "<span class='itemInfoReqVal'> x" + item.req[i + 1] + "</span>",
                        parent: itemInfoHolder
                    });
                }
                const max = isSandbox ? item.group.sandboxLimit || Math.max(item.group.limit * 3, 99) : item.group.limit;
                if (item.group.limit) {
                    UTILS.generateElement({
                        class: "itemInfoLmt",
                        text: (player.itemCounts[item.group.id] || 0) + "/" + max,
                        parent: itemInfoHolder
                    });
                }
            }
        }
    } else {
        itemInfoHolder.classList.remove("visible");
    }
}

let allianceNotifications = [];
let alliancePlayers = [];
function allianceNotification(sid, name) {
    allianceNotifications.push({
        sid: sid,
        name: name
    });
    updateNotifications();
}

function updateNotifications() {
    if (allianceNotifications[0]) {
        var tmpN = allianceNotifications[0];
        UTILS.removeAllChildren(noticationDisplay);
        noticationDisplay.style.display = "block";
        UTILS.generateElement({
            class: "notificationText",
            text: tmpN.name,
            parent: noticationDisplay
        });
        UTILS.generateElement({
            class: "notifButton",
            html: "<i class='material-icons' style='font-size:28px;color:#cc5151;'>&#xE14C;</i>",
            parent: noticationDisplay,
            onclick: function () {
                aJoinReq(0);
            },
            hookTouch: true
        });
        UTILS.generateElement({
            class: "notifButton",
            html: "<i class='material-icons' style='font-size:28px;color:#8ecc51;'>&#xE876;</i>",
            parent: noticationDisplay,
            onclick: function () {
                aJoinReq(1);
            },
            hookTouch: true
        });
    } else {
        noticationDisplay.style.display = "none";
    }
}



function addAlliance(data) {
    alliances.push(data);
    if (allianceMenu.style.display == "block")
        showAllianceMenu();
}

function setPlayerTeam(team, isOwner) {
    if (player) {
        player.team = team;
        player.isOwner = isOwner;
        if (allianceMenu.style.display == "block")
            showAllianceMenu();
    }
}

function setAlliancePlayers(data) {
    alliancePlayers = data;
    if (allianceMenu.style.display == "block")
        showAllianceMenu();
}

function deleteAlliance(sid) {
    for (var i = alliances.length - 1; i >= 0; i--) {
        if (alliances[i].sid == sid)
            alliances.splice(i, 1);
    }
    if (allianceMenu.style.display == "block")
        showAllianceMenu();
}

function toggleAllianceMenu() {
    resetMoveDir();
    if (allianceMenu.style.display != "block") {
        showAllianceMenu();
    } else {
        allianceMenu.style.display = "none";
    }
}
function hideAllianceMenu() {
    if (allianceMenu.style.display == "block") {
        allianceMenu.style.display = "none";
    }
}
function showAllianceMenu() {
    if (player && player.alive) {
        closeChat();
        storeMenu.style.display = "none";
        allianceMenu.style.display = "block";
        UTILS.removeAllChildren(allianceHolder);
        if (player.team) {
            for (var i = 0; i < alliancePlayers.length; i += 2) {
                (function (i) {
                    var tmp = UTILS.generateElement({
                        class: "allianceItem",
                        style: "color:" + (alliancePlayers[i] == player.sid ? "#fff" : "rgba(255,255,255,0.6)"),
                        text: alliancePlayers[i + 1],
                        parent: allianceHolder
                    });
                    if (player.isOwner && alliancePlayers[i] != player.sid) {
                        UTILS.generateElement({
                            class: "joinAlBtn",
                            text: "Kick",
                            onclick: function () {
                                kickFromClan(alliancePlayers[i]);
                            },
                            hookTouch: true,
                            parent: tmp
                        });
                    }
                })(i);
            }
        } else {
            if (alliances.length) {
                for (var i = 0; i < alliances.length; ++i) {
                    (function (i) {
                        var tmp = UTILS.generateElement({
                            class: "allianceItem",
                            style: "color:" + (alliances[i].sid == player.team ? "#fff" : "rgba(255,255,255,0.6)"),
                            text: alliances[i].sid,
                            parent: allianceHolder
                        });
                        UTILS.generateElement({
                            class: "joinAlBtn",
                            text: "Join",
                            onclick: function () {
                                sendJoin(i);
                            },
                            hookTouch: true,
                            parent: tmp
                        });
                    })(i);
                }
            } else {
                UTILS.generateElement({
                    class: "allianceItem",
                    text: "No Tribes Yet",
                    parent: allianceHolder
                });
            }
        }
        UTILS.removeAllChildren(allianceManager);
        if (player.team) {
            UTILS.generateElement({
                class: "allianceButtonM",
                style: "width: 360px",
                text: player.isOwner ? "Delete Tribe" : "Leave Tribe",
                onclick: function () {
                    leaveAlliance()
                },
                hookTouch: true,
                parent: allianceManager
            });
        } else {
            UTILS.generateElement({
                tag: "input",
                type: "text",
                id: "allianceInput",
                maxLength: 7,
                placeholder: "unique name",
                ontouchstart: function (ev) {
                    ev.preventDefault();
                    var newValue = prompt("unique name", ev.currentTarget.value);
                    ev.currentTarget.value = newValue.slice(0, 7);
                },
                parent: allianceManager
            });
            UTILS.generateElement({
                tag: "div",
                class: "allianceButtonM",
                style: "width: 140px;",
                text: "Create",
                onclick: function () {
                    createAlliance();
                },
                hookTouch: true,
                parent: allianceManager
            });
        }
    }
}
function aJoinReq(join) {
    io.send("P", allianceNotifications[0].sid, join);
    allianceNotifications.splice(0, 1);
    updateNotifications();
}
function kickFromClan(sid) {
    io.send("Q", sid);
}
function sendJoin(index) {
    io.send("b", alliances[index].sid);
}
function createAlliance() {
    io.send("L", document.getElementById("allianceInput").value);
}
function leaveAlliance() {
    allianceNotifications = [];
    updateNotifications();
    io.send("N");
}
let lastDeath;
let minimapData;
let mapMarker;
let mapPings = [];
let tmpPing;
function MapPing() {
    this.init = function (x, y) {
        this.scale = 0;
        this.x = x;
        this.y = y;
        this.active = true;
    };
    this.update = function (ctxt, delta) {
        if (this.active) {
            this.scale += delta * 0.05;
            if (this.scale >= config.mapPingScale) {
                this.active = false;
            } else {
                ctxt.globalAlpha = 1 - Math.max(0, this.scale / config.mapPingScale);
                ctxt.beginPath();
                ctxt.arc(this.x / config.mapScale * mapDisplay.width, this.y / config.mapScale * mapDisplay.width, this.scale, 0, Math.PI * 2);
                ctxt.stroke();
            }
        }
    };
}
function pingMap(x, y) {
    for (var i = 0; i < mapPings.length; ++i) {
        if (!mapPings[i].active) {
            tmpPing = mapPings[i];
            break;
        }
    }
    if (!tmpPing) {
        tmpPing = new MapPing();
        mapPings.push(tmpPing);
    }
    tmpPing.init(x, y);
}
function updateMapMarker() {
    if (!mapMarker) {
        mapMarker = {};
    }
    mapMarker.x = player.x;
    mapMarker.y = player.y;
}
function updateMinimap(data) {
    minimapData = data;
}
function renderMinimap(delta) {
    if (player && player.alive) {
        mapContext.clearRect(0, 0, mapDisplay.width, mapDisplay.height);
        mapContext.strokeStyle = "#fff";
        mapContext.lineWidth = 4;
        for (var i = 0; i < mapPings.length; ++i) {
            tmpPing = mapPings[i];
            tmpPing.update(mapContext, delta);
        }
        mapContext.globalAlpha = 1;
        mapContext.fillStyle = "#fff";
        renderCircle(player.x / config.mapScale * mapDisplay.width, player.y / config.mapScale * mapDisplay.height, 7, mapContext, true);
        mapContext.fillStyle = "rgba(255,255,255,0.35)";
        if (player.team && minimapData) {
            for (let i = 0; i < minimapData.length;) {
                renderCircle(minimapData[i] / config.mapScale * mapDisplay.width, minimapData[i + 1] / config.mapScale * mapDisplay.height, 7, mapContext, true);
                i += 2;
            }
        }
        if (lastDeath) {
            mapContext.fillStyle = "#fc5553";
            mapContext.font = "34px Hammersmith One";
            mapContext.textBaseline = "middle";
            mapContext.textAlign = "center";
            mapContext.fillText("x", lastDeath.x / config.mapScale * mapDisplay.width, lastDeath.y / config.mapScale * mapDisplay.height);
        }
        if (mapMarker) {
            mapContext.fillStyle = "#fff";
            mapContext.font = "34px Hammersmith One";
            mapContext.textBaseline = "middle";
            mapContext.textAlign = "center";
            mapContext.fillText("x", mapMarker.x / config.mapScale * mapDisplay.width, mapMarker.y / config.mapScale * mapDisplay.height);
        }
    }
}

let currentStoreIndex = 0;
function changeStoreIndex(index) {
    if (currentStoreIndex != index) {
        currentStoreIndex = index;
        generateStoreList();
    }
}
function toggleStoreMenu() {
    if (storeMenu.style.display != "block") {
        storeMenu.style.display = "block";
        allianceMenu.style.display = "none";
        closeChat();
        generateStoreList();
    } else {
        closeStoreMenu();
    }
}
function closeStoreMenu() {
    if (storeMenu.style.display == "block") {
        storeMenu.style.display = "none";
        showItemInfo();
    }
}
function updateStoreItems(type, id, index) {
    if (index) {
        if (!type) {
            player.tails[id] = 1;
        } else {
            player.tailIndex = id;
        }
    } else if (!type) {
        player.skins[id] = 1;
    } else {
        player.skinIndex = id;
    }
    if (storeMenu.style.display == "block") {
        generateStoreList();
    }
}
function generateStoreList() {
    if (player) {
        UTILS.removeAllChildren(storeHolder);
        var index = currentStoreIndex;
        var tmpArray = index ? accessories : hats;
        for (var i = 0; i < tmpArray.length; ++i) {
            if (!tmpArray[i].dontSell) {
                (function (i) {
                    var tmp = UTILS.generateElement({
                        id: "storeDisplay" + i,
                        class: "storeItem",
                        onmouseout: function () {
                            showItemInfo();
                        },
                        onmouseover: function () {
                            showItemInfo(tmpArray[i], false, true);
                        },
                        parent: storeHolder
                    });
                    UTILS.hookTouchEvents(tmp, true);
                    UTILS.generateElement({
                        tag: "img",
                        class: "hatPreview",
                        src: "../img/" + (index ? "accessories/access_" : "hats/hat_") + tmpArray[i].id + (tmpArray[i].topSprite ? "_p" : "") + ".png",
                        parent: tmp
                    });
                    UTILS.generateElement({
                        tag: "span",
                        text: tmpArray[i].name,
                        parent: tmp
                    });
                    if (index ? !player.tails[tmpArray[i].id] : !player.skins[tmpArray[i].id]) {
                        UTILS.generateElement({
                            class: "joinAlBtn",
                            style: "margin-top: 5px",
                            text: "Buy",
                            onclick: function () {
                                storeBuy(tmpArray[i].id, index);
                            },
                            hookTouch: true,
                            parent: tmp
                        });
                        UTILS.generateElement({
                            tag: "span",
                            class: "itemPrice",
                            text: tmpArray[i].price,
                            parent: tmp
                        });
                    } else if ((index ? player.tailIndex : player.skinIndex) == tmpArray[i].id) {
                        UTILS.generateElement({
                            class: "joinAlBtn",
                            style: "margin-top: 5px",
                            text: "Unequip",
                            onclick: function () {
                                storeEquip(0, index);
                            },
                            hookTouch: true,
                            parent: tmp
                        });
                    } else {
                        UTILS.generateElement({
                            class: "joinAlBtn",
                            style: "margin-top: 5px",
                            text: "Equip",
                            onclick: function () {
                                storeEquip(tmpArray[i].id, index);
                            },
                            hookTouch: true,
                            parent: tmp
                        });
                    }
                })(i);
            }
        }
    }
}
function storeEquip(id, index) {
    io.send("c", 0, id, index);
}
function storeBuy(id, index) {
    io.send("c", 1, id, index);
}
function hideAllWindows() {
    storeMenu.style.display = "none";
    allianceMenu.style.display = "none";
    closeChat();
}

function prepareUI() {
    var savedNativeValue = getSavedVal("native_resolution");
    if (!savedNativeValue) {
        setUseNativeResolution(typeof cordova !== "undefined");
    } else {
        setUseNativeResolution(savedNativeValue == "true");
    }
    showPing = getSavedVal("show_ping") == "true";
    pingDisplay.hidden = !inGame;
    const playSound = getSavedVal("moo_moosic");
    setInterval(function () {
        if (window.cordova) {
            document.getElementById("downloadButtonContainer").classList.add("cordova");
            document.getElementById("mobileDownloadButtonContainer").classList.add("cordova");
        }
    }, 1000);
    updateSkinColorPicker();
    UTILS.removeAllChildren(actionBar);
    for (var t = 0; t < items.weapons.length + items.list.length; ++t) {
        (function (i) {
            UTILS.generateElement({
                id: "actionBarItem" + i,
                class: "actionBarItem",
                style: "display:none",
                onmouseout: function () {
                    showItemInfo();
                },
                parent: actionBar
            });
        })(t);
    }
    for (var i = 0; i < items.list.length + items.weapons.length; ++i) {
        (function (i) {
            var tmpCanvas = document.createElement("canvas");
            tmpCanvas.width = tmpCanvas.height = 66;
            var tmpContext = tmpCanvas.getContext("2d");
            tmpContext.translate(tmpCanvas.width / 2, tmpCanvas.height / 2);
            tmpContext.imageSmoothingEnabled = false;
            tmpContext.webkitImageSmoothingEnabled = false;
            tmpContext.mozImageSmoothingEnabled = false;
            if (items.weapons[i]) {
                tmpContext.rotate(Math.PI / 4 + Math.PI);
                var tmpSprite = new Image();
                toolSprites[items.weapons[i].src] = tmpSprite;
                tmpSprite.onload = function () {
                    this.isLoaded = true;
                    var tmpPad = 1 / (this.height / this.width);
                    var tmpMlt = items.weapons[i].iPad || 1;
                    tmpContext.drawImage(this, -(tmpCanvas.width * tmpMlt * config.iconPad * tmpPad) / 2, -(tmpCanvas.height * tmpMlt * config.iconPad) / 2, tmpCanvas.width * tmpMlt * tmpPad * config.iconPad, tmpCanvas.height * tmpMlt * config.iconPad);
                    tmpContext.fillStyle = "rgba(0, 0, 70, 0.1)";
                    tmpContext.globalCompositeOperation = "source-atop";
                    tmpContext.fillRect(-tmpCanvas.width / 2, -tmpCanvas.height / 2, tmpCanvas.width, tmpCanvas.height);
                    document.getElementById("actionBarItem" + i).style.backgroundImage = "url(" + tmpCanvas.toDataURL() + ")";
                };
                tmpSprite.src = ".././img/weapons/" + items.weapons[i].src + ".png";
                var tmpUnit = document.getElementById("actionBarItem" + i);
                tmpUnit.onmouseover = UTILS.checkTrusted(function () {
                    showItemInfo(items.weapons[i], true);
                });
                tmpUnit.onclick = UTILS.checkTrusted(function () {
                    selectToBuild(i, true);
                });
                UTILS.hookTouchEvents(tmpUnit);
            } else {
                var tmpSprite = getItemSprite(items.list[i - items.weapons.length], true);
                var tmpScale = Math.min(tmpCanvas.width - config.iconPadding, tmpSprite.width);
                tmpContext.globalAlpha = 1;
                tmpContext.drawImage(tmpSprite, -tmpScale / 2, -tmpScale / 2, tmpScale, tmpScale);
                tmpContext.fillStyle = "rgba(0, 0, 70, 0.1)";
                tmpContext.globalCompositeOperation = "source-atop";
                tmpContext.fillRect(-tmpScale / 2, -tmpScale / 2, tmpScale, tmpScale);
                document.getElementById("actionBarItem" + i).style.backgroundImage = "url(" + tmpCanvas.toDataURL() + ")";
                var tmpUnit = document.getElementById("actionBarItem" + i);
                tmpUnit.onmouseover = UTILS.checkTrusted(function () {
                    showItemInfo(items.list[i - items.weapons.length]);
                });
                tmpUnit.onclick = UTILS.checkTrusted(function () {
                    selectToBuild(i - items.weapons.length);
                });
                UTILS.hookTouchEvents(tmpUnit);
            }
        })(i);
    }
    nameInput.onchange = name => {
        name.target.value = (name.target.value || "").slice(0, 15);
    };
    nameInput.onkeypress = i => {
        if (i.key === "Enter") {
            i.preventDefault();
            enterGameButton.onclick(i);
            return false;
        }
    };
    nativeResolutionCheckbox.checked = useNativeResolution;
    nativeResolutionCheckbox.onchange = UTILS.checkTrusted(function (e) {
        setUseNativeResolution(e.target.checked);
    });
    showPingCheckbox.checked = showPing;
    showPingCheckbox.onchange = UTILS.checkTrusted(function (e) {
        showPing = true;
        pingDisplay.hidden = false
        saveVal("show_ping", showPing ? "true" : "false");
    });
}

function updateItems(data, wpn) {
    if (data) {
        if (wpn) {
            player.weapons = data;
        } else {
            player.items = data;
        }
    }
    for (var i = 0; i < items.list.length; ++i) {
        var tmpI = items.weapons.length + i;
        document.getElementById("actionBarItem" + tmpI).style.display = player.items.indexOf(items.list[i].id) >= 0 ? "inline-block" : "none";
    }
    for (var i = 0; i < items.weapons.length; ++i) {
        document.getElementById("actionBarItem" + i).style.display = player.weapons[items.weapons[i].type] == items.weapons[i].id ? "inline-block" : "none";
    }
}

function setUseNativeResolution(useNative) {
    useNativeResolution = useNative;
    pixelDensity = useNative ? window.devicePixelRatio || 1 : 1;
    nativeResolutionCheckbox.checked = useNative;
    saveVal("native_resolution", useNative.toString());
    resize();
}

function updateGuide() {
    if (usingTouch) {
        guideCard.classList.add("touch");
    } else {
        guideCard.classList.remove("touch");
    }
}

function toggleSettings() {
    if (guideCard.classList.contains("showing")) {
        guideCard.classList.remove("showing");
        settingsButtonTitle.innerText = "Settings";
    } else {
        guideCard.classList.add("showing");
        settingsButtonTitle.innerText = "Close";
    }
}

function updateSkinColorPicker() {
    var tmpHTML = "";
    for (var i = 0; i < config.skinColors.length; ++i) {
        if (i == skinColor) {
            tmpHTML += "<div class='skinColorItem activeSkin' style='background-color:" + config.skinColors[i] + "' onclick='selectSkinColor(" + i + ")'></div>";
        } else {
            tmpHTML += "<div class='skinColorItem' style='background-color:" + config.skinColors[i] + "' onclick='selectSkinColor(" + i + ")'></div>";
        }
    }
    skinColorHolder.innerHTML = tmpHTML;
}
function selectSkinColor(index) {
    skinColor = index;
    updateSkinColorPicker();
}

const chatBox = document.getElementById("chatBox");
const chatHolder = document.getElementById("chatHolder");
function toggleChat() {
    if (usingTouch) {
        setTimeout(function () {
            let chatMessage = prompt("chat message");
            if (chatMessage) {
                sendChat(chatMessage);
            }
        }, 1);
    } else if (chatHolder.style.display == "block") {
        if (chatBox.value) {
            sendChat(chatBox.value);
        }
        closeChat();
    } else {
        storeMenu.style.display = "none";
        allianceMenu.style.display = "none";
        chatHolder.style.display = "block";
        chatBox.focus();
        resetMoveDir();
    }
    chatBox.value = "";
}

function sendChat(message) {
    io.send("6", message.slice(0, 30));
}
function closeChat() {
    chatBox.value = "";
    chatHolder.style.display = "none";
}
function receiveChat(sid, message) {
    var tmpPlayer = findPlayerBySID(sid);
    if (tmpPlayer) {
        tmpPlayer.chatMessage = message;
        tmpPlayer.chatCountdown = config.chatCountdown;
    }
}
window.addEventListener("resize", UTILS.checkTrusted(resize));
function resize() {
    screenWidth = window.innerWidth;
    screenHeight = window.innerHeight;
    var scaleFillNative = Math.max(screenWidth / maxScreenWidth, screenHeight / maxScreenHeight) * pixelDensity;
    gameCanvas.width = screenWidth * pixelDensity;
    gameCanvas.height = screenHeight * pixelDensity;
    gameCanvas.style.width = screenWidth + "px";
    gameCanvas.style.height = screenHeight + "px";
    mainContext.setTransform(scaleFillNative, 0, 0, scaleFillNative, (screenWidth * pixelDensity - maxScreenWidth * scaleFillNative) / 2, (screenHeight * pixelDensity - maxScreenHeight * scaleFillNative) / 2);
}
resize();
var usingTouch;
setUsingTouch(false);
function setUsingTouch(using) {
    usingTouch = using;
    updateGuide();
}
window.setUsingTouch = setUsingTouch;
const leaderboardButton = document.getElementById("leaderboardButton");
const leaderboard = document.getElementById("leaderboard");
leaderboardButton.addEventListener("touchstart", () => {
    leaderboard.classList.add("is-showing");
});
const hideElement = () => { leaderboard.classList.remove("is-showing"); };
document.body.addEventListener("touchend", hideElement);
document.body.addEventListener("touchleave", hideElement);
document.body.addEventListener("touchcancel", hideElement);

if (!Mobile) {
    let GameInput = function (e) {
        e.preventDefault();
        e.stopPropagation();
        setUsingTouch(false);
        mouseX = e.clientX;
        mouseY = e.clientY;
    };
    let MouseDown = function (e) {
        setUsingTouch(false);
        if (attackState != 1) {
            attackState = 1;
            sendAttackState();
        }
    };
    let MouseUp = function (e) {
        setUsingTouch(false);
        if (attackState != 0) {
            attackState = 0;
            sendAttackState();
        }
    };
    var gameInput = GameInput;
    var mouseDown = MouseDown;
    var mouseUp = MouseUp;
    const mals = document.getElementById("touch-controls-fullscreen");
    mals.style.display = "block";
    mals.addEventListener("mousemove", gameInput, false);
    mals.addEventListener("mousedown", mouseDown, false);
    mals.addEventListener("mouseup", mouseUp, false);
}


let isMobile = false;
let dirr;
function getMoveDir() {
    let dx = 0;
    let dy = 0;
    let dir;
    if (usingTouch) {
        if (!isMobile) {
            return;
        }
        dir = dirr;
    }
    for (const key in moveKeys) {
        let tmpDir = moveKeys[key];
        dx += !!keys[key] * tmpDir[0];
        dy += !!keys[key] * tmpDir[1];
    }
    if (dx != 0 || dy != 0) {
        dir = Math.atan2(dy, dx);
    }
    if (dir !== undefined) {
        return UTILS.fixTo(dir, 2);
    }
}
let lastDir;
function getAttackDir() {
    if (player) {
        if (!player.lockDir && !usingTouch) {
            lastDir = Math.atan2(mouseY - screenHeight / 2, mouseX - screenWidth / 2);
        }
        return UTILS.fixTo(lastDir || 0, 2);
    } else {
        return 0;
    }
}
var keys = {};
var moveKeys = {
    87: [0, -1],
    38: [0, -1],
    83: [0, 1],
    40: [0, 1],
    65: [-1, 0],
    37: [-1, 0],
    68: [1, 0],
    39: [1, 0]
};
function resetMoveDir() {
    keys = {};
    io.send("e");
}
function keysActive() {
    return allianceMenu.style.display != "block" && chatHolder.style.display != "block";
}


function keyDown(event) {
    let keyNum = event.which || event.keyCode || 0;
    if (keyNum == 27) {
        hideAllWindows();
    } else if (player && player.alive && keysActive()) {
        if (!keys[keyNum]) {
            keys[keyNum] = 1;
            if (keyNum == 69) {
                sendAutoGather();
            } else if (keyNum == 67) {
                updateMapMarker();
            } else if (keyNum == 88) {
                sendLockDir();
            } else if (player.weapons[keyNum - 49] != undefined) {
                selectToBuild(player.weapons[keyNum - 49], true);
            } else if (player.items[keyNum - 49 - player.weapons.length] != undefined) {
                selectToBuild(player.items[keyNum - 49 - player.weapons.length]);
            } else if (keyNum == 81) {
                selectToBuild(player.items[0]);
            } else if (keyNum == 82) {
                sendMapPing();
            } else if (moveKeys[keyNum]) {
                sendMoveDir();
            } else if (keyNum == 32) {
                attackState = 1;
                sendAttackState();
            }
        }
    }
}
window.addEventListener("keydown", UTILS.checkTrusted(keyDown));
function keyUp(event) {
    if (player && player.alive) {
        let keyNum = event.which || event.keyCode || 0;
        if (keyNum == 13) {
            if (allianceMenu.style.display === "block") {
                return;
            }
            toggleChat();
        } else if (keysActive() && keys[keyNum]) {
            keys[keyNum] = 0;
            if (moveKeys[keyNum]) {
                sendMoveDir();
            } else if (keyNum == 32) {
                attackState = 0;
                sendAttackState();
            }
        }
    }
}
window.addEventListener("keyup", UTILS.checkTrusted(keyUp));
function sendAttackState() {
    if (player && player.alive) {
        io.send("F", attackState, player.buildIndex >= 0 ? getAttackDir() : null);
    }
}
var lastMoveDir = undefined;
function sendMoveDir() {
    var newMoveDir = getMoveDir();
    if (lastMoveDir == undefined || newMoveDir == undefined || Math.abs(newMoveDir - lastMoveDir) > 0.3) {
        io.send("9", newMoveDir);
        lastMoveDir = newMoveDir;
    }
}

function sendLockDir() {
    player.lockDir = player.lockDir ? 0 : 1;
    io.send("K", 0);
}
function sendMapPing() {
    io.send("S", 1);
}
function sendAutoGather() {
    io.send("K", 1);
}
function selectToBuild(index, wpn) {
    io.send("z", index, wpn);
}

function enterGame() {
    pingDisplay.hidden = !showPing;
    window.onbeforeunload = function (e) {
        return "Are you sure?";
    };
    saveVal("moo_name", nameInput.value);
    if (!inGame && socketReady()) {
        inGame = true;
        Sound.stop("menu");
        showLoadingText("Loading...");
        io.send("M", {
            name: nameInput.value,
            moofoll: moofoll,
            skin: skinColor
        });
    }
    hideFloatingConsentButton();
}
function hideFloatingConsentButton() {
    var button = document.getElementById("ot-sdk-btn-floating");
    if (button) {
        button.style.display = "none";
    }
}
function showFloatingConsentButton() {
    var button = document.getElementById("ot-sdk-btn-floating");
    if (button) {
        button.style.display = "block";
    }
}

let firstSetup = true;
let isAttacking = false;
function setupGame(yourSID) {
    loadingText.style.display = "none";
    menuCardHolder.style.display = "block";
    mainMenu.style.display = "none";
    keys = {};
    playerSID = yourSID;
    attackState = 0;
    inGame = true;
    if (firstSetup) {
        firstSetup = false;
        gameObjects.length = 0;
    }
    if (Mobile) {
        TouchControls.enable({
            onStartMoving: () => {
                closeStoreMenu();
                hideAllianceMenu();
                setUsingTouch(true);
                isMoving = true;
            },
            onStopMoving: () => {
                isMoving = false;
                sendMoveDirection();
            },
            onRotateMoving: (event, joystick) => {
                if (joystick.force < 0.25) return;
                moveDirection = -joystick.angle.radian;
                sendMoveDirection();
                if (!isAttacking) attackDirection = moveDirection;
            },
            onStartAttacking: () => {
                closeStoreMenu();
                hideAllianceMenu();
                setUsingTouch(true);
                isAttacking = true;
                if (player.buildIndex < 0) {
                    attackState = 1;
                    sendAttackState();
                }
            },
            onStopAttacking: () => {
                if (player.buildIndex >= 0) {
                    attackState = 1;
                    sendAttackState();
                }
                attackState = 0;
                sendAttackState();
                isAttacking = false;
            },
            onRotateAttacking: (event, joystick) => {
                if (joystick.force >= 0.25)
                    attackDirection = -joystick.angle.radian;
            }
        });
    }
}
function showText(x, y, value, type) {
    if (type === -1) {
        textManager.showText(x, y, 50, 0.18, 500, i, "#ee5551");
    } else {
        textManager.showText(x, y, 50, 0.18, 500, Math.abs(value), value >= 0 ? "#fff" : "#8ecc51");
    }
}
let deathTextScale = 99999;
function killPlayer() {
    inGame = false;
    prepareMenuBackground();
    gameUI.style.display = "none";
    hideAllWindows();
    lastDeath = {
        x: player.x,
        y: player.y
    };
    loadingText.style.display = "none";
    diedText.style.display = "block";
    diedText.style.fontSize = "0px";
    deathTextScale = 0;
    setTimeout(function () {
        menuCardHolder.style.display = "block";
        mainMenu.style.display = "block";
        diedText.style.display = "none";
    }, config.deathFadeout);
    loadServers();
}

function killObjects(sid) {
    if (player) {
        objectManager.removeAllItems(sid);
    }
}
function killObject(sid) {
    objectManager.disableBySid(sid);
}
function updateStatusDisplay() {
    scoreDisplay.innerText = player.points;
    foodDisplay.innerText = player.food;;
    woodDisplay.innerText = player.wood;
    stoneDisplay.innerText = player.stone;
    killCounter.innerText = player.kills
}
var iconSprites = {};
var icons = ["crown", "skull"];
function loadIcons() {
    for (var i = 0; i < icons.length; ++i) {
        var tmpSprite = new Image();
        tmpSprite.onload = function () {
            this.isLoaded = true;
        };
        tmpSprite.src = "./img/icons/" + icons[i] + ".png";
        iconSprites[icons[i]] = tmpSprite;
    }
}

var tmpList = [];
function updateUpgrades(points, age) {
    player.upgradePoints = points;
    player.upgrAge = age;
    if (points > 0) {
        tmpList.length = 0;
        UTILS.removeAllChildren(upgradeHolder);
        for (var i = 0; i < items.weapons.length; ++i) {
            if (items.weapons[i].age == age && (items.weapons[i].pre == undefined || player.weapons.indexOf(items.weapons[i].pre) >= 0)) {
                var e = UTILS.generateElement({
                    id: "upgradeItem" + i,
                    class: "actionBarItem",
                    onmouseout: function () {
                        showItemInfo();
                    },
                    parent: upgradeHolder
                });
                e.style.backgroundImage = document.getElementById("actionBarItem" + i).style.backgroundImage;
                tmpList.push(i);
            }
        }
        for (var i = 0; i < items.list.length; ++i) {
            if (items.list[i].age == age && (items.list[i].pre == undefined || player.items.indexOf(items.list[i].pre) >= 0)) {
                var tmpI = items.weapons.length + i;
                var e = UTILS.generateElement({
                    id: "upgradeItem" + tmpI,
                    class: "actionBarItem",
                    onmouseout: function () {
                        showItemInfo();
                    },
                    parent: upgradeHolder
                });
                e.style.backgroundImage = document.getElementById("actionBarItem" + tmpI).style.backgroundImage;
                tmpList.push(tmpI);
            }
        }
        for (var i = 0; i < tmpList.length; i++) {
            (function (i) {
                var tmpItem = document.getElementById("upgradeItem" + i);
                tmpItem.onmouseover = function () {
                    if (items.weapons[i]) {
                        showItemInfo(items.weapons[i], true);
                    } else {
                        showItemInfo(items.list[i - items.weapons.length]);
                    }
                };
                tmpItem.onclick = UTILS.checkTrusted(function () {
                    io.send("H", i);
                });
                UTILS.hookTouchEvents(tmpItem);
            })(tmpList[i]);
        }
        if (tmpList.length) {
            upgradeHolder.style.display = "block";
            upgradeCounter.style.display = "block";
            upgradeCounter.innerHTML = "SELECT ITEMS (" + points + ")";
        } else {
            upgradeHolder.style.display = "none";
            upgradeCounter.style.display = "none";
            showItemInfo();
        }
    } else {
        upgradeHolder.style.display = "none";
        upgradeCounter.style.display = "none";
        showItemInfo();
    }
}

function updateAge(xp, mxp, age) {
    if (xp != undefined) {
        player.XP = xp;
    }
    if (mxp != undefined) {
        player.maxXP = mxp;
    }
    if (age != undefined) {
        player.age = age;
    }
    if (age == config.maxAge) {
        ageText.innerHTML = "MAX AGE";
        ageBarBody.style.width = "100%";
    } else {
        ageText.innerHTML = "AGE " + player.age;
        ageBarBody.style.width = player.XP / player.maxXP * 100 + "%";
    }
}

function updateLeaderboard(data) {
    UTILS.removeAllChildren(leaderboardData);
    var tmpC = 1;
    for (var i = 0; i < data.length; i += 3) {
        (function (i) {
            UTILS.generateElement({
                class: "leaderHolder",
                parent: leaderboardData,
                children: [UTILS.generateElement({
                    class: "leaderboardItem",
                    style: "color:" + (data[i] == playerSID ? "#fff" : "rgba(255,255,255,0.6)"),
                    text: tmpC + ". " + (data[i + 1] != "" ? data[i + 1] : "unknown")
                }), UTILS.generateElement({
                    class: "leaderScore",
                    text: UTILS.kFormat(data[i + 2]) || "0"
                })]
            });
        })(i);
        tmpC++;
    }
}
function updateGame() {
    if (true) {
        if (player && (!lastSent || now - lastSent >= 1000 / config.clientSendRate)) {
            lastSent = now;
            const dir = getAttackDir();
            if (lastSent !== dir) {
                lastSent = dir;
                io.send("D", dir);
            }
        }
        if (deathTextScale < 120) {
            deathTextScale += 0.1 * delta;
            diedText.style.fontSize = Math.min(Math.round(deathTextScale), 120) + "px";
        }
        if (player) {
            var tmpDist = UTILS.getDistance(camX, camY, player.x, player.y);
            var tmpDir2 = UTILS.getDirection(player.x, player.y, camX, camY);
            var camSpd = Math.min(tmpDist * 0.01 * delta, tmpDist);
            if (tmpDist > 0.05) {
                camX += camSpd * Math.cos(tmpDir2);
                camY += camSpd * Math.sin(tmpDir2);
            } else {
                camX = player.x;
                camY = player.y;
            }
        } else {
            camX = config.mapScale / 2;
            camY = config.mapScale / 2;
        }
        var lastTime = now - 1e3 / config.serverUpdateRate;
        var tmpDiff;
        for (var i = 0; i < players.length + ais.length; ++i) {
            tmpObj = players[i] || ais[i - players.length];
            if (tmpObj && tmpObj.visible) {
                if (tmpObj.forcePos) {
                    tmpObj.x = tmpObj.x2;
                    tmpObj.y = tmpObj.y2;
                    tmpObj.dir = tmpObj.d2;
                } else {
                    var total = tmpObj.t2 - tmpObj.t1;
                    var ratio = (lastTime - tmpObj.t1) / total;
                    var rate = 170;
                    tmpObj.dt += delta;
                    var tmpRate = Math.min(1.7, tmpObj.dt / rate);
                    var tmpDiff = tmpObj.x2 - tmpObj.x1;
                    tmpObj.x = tmpObj.x1 + tmpDiff * tmpRate;
                    tmpDiff = tmpObj.y2 - tmpObj.y1;
                    tmpObj.y = tmpObj.y1 + tmpDiff * tmpRate;
                    tmpObj.dir = Math.lerpAngle(tmpObj.d2, tmpObj.d1, Math.min(1.2, ratio));
                }
            }
        }
        var xOffset = camX - maxScreenWidth / 2;
        var yOffset = camY - maxScreenHeight / 2;
        if (config.snowBiomeTop - yOffset <= 0 && config.mapScale - config.snowBiomeTop - yOffset >= maxScreenHeight) {
            mainContext.fillStyle = "#b6db66";
            mainContext.fillRect(0, 0, maxScreenWidth, maxScreenHeight);
        } else if (config.mapScale - config.snowBiomeTop - yOffset <= 0) {
            mainContext.fillStyle = "#dbc666";
            mainContext.fillRect(0, 0, maxScreenWidth, maxScreenHeight);
        } else if (config.snowBiomeTop - yOffset >= maxScreenHeight) {
            mainContext.fillStyle = "#fff";
            mainContext.fillRect(0, 0, maxScreenWidth, maxScreenHeight);
        } else if (config.snowBiomeTop - yOffset >= 0) {
            mainContext.fillStyle = "#fff";
            mainContext.fillRect(0, 0, maxScreenWidth, config.snowBiomeTop - yOffset);
            mainContext.fillStyle = "#b6db66";
            mainContext.fillRect(0, config.snowBiomeTop - yOffset, maxScreenWidth, maxScreenHeight - (config.snowBiomeTop - yOffset));
        } else {
            mainContext.fillStyle = "#b6db66";
            mainContext.fillRect(0, 0, maxScreenWidth, config.mapScale - config.snowBiomeTop - yOffset);
            mainContext.fillStyle = "#dbc666";
            mainContext.fillRect(0, config.mapScale - config.snowBiomeTop - yOffset, maxScreenWidth, maxScreenHeight - (config.mapScale - config.snowBiomeTop - yOffset));
        }
        if (!firstSetup) {
            waterMult += waterPlus * config.waveSpeed * delta;
            if (waterMult >= config.waveMax) {
                waterMult = config.waveMax;
                waterPlus = -1;
            } else if (waterMult <= 1) {
                waterMult = waterPlus = 1;
            }
            mainContext.globalAlpha = 1;
            mainContext.fillStyle = "#dbc666";
            renderWaterBodies(xOffset, yOffset, mainContext, config.riverPadding);
            mainContext.fillStyle = "#91b2db";
            renderWaterBodies(xOffset, yOffset, mainContext, (waterMult - 1) * 250);
        }
        mainContext.lineWidth = 4;
        mainContext.strokeStyle = "#000";
        mainContext.globalAlpha = 0.06;
        mainContext.beginPath();
        for (var x = -camX; x < maxScreenWidth; x += maxScreenHeight / 18) {
            if (x > 0) {
                mainContext.moveTo(x, 0);
                mainContext.lineTo(x, maxScreenHeight);
            }
        }
        for (var y = -camY; y < maxScreenHeight; y += maxScreenHeight / 18) {
            if (x > 0) {
                mainContext.moveTo(0, y);
                mainContext.lineTo(maxScreenWidth, y);
            }
        }
        mainContext.stroke();
        mainContext.globalAlpha = 1;
        mainContext.strokeStyle = outlineColor;
        renderGameObjects(-1, xOffset, yOffset);
        mainContext.globalAlpha = 1;
        mainContext.lineWidth = outlineWidth;
        renderProjectiles(0, xOffset, yOffset);
        renderPlayers(xOffset, yOffset, 0);
        mainContext.globalAlpha = 1;
        for (var i = 0; i < ais.length; ++i) {
            tmpObj = ais[i];
            if (tmpObj.active && tmpObj.visible) {
                tmpObj.animate(delta);
                mainContext.save();
                mainContext.translate(tmpObj.x - xOffset, tmpObj.y - yOffset);
                mainContext.rotate(tmpObj.dir + tmpObj.dirPlus - Math.PI / 2);
                renderAI(tmpObj, mainContext);
                mainContext.restore();
            }
        }
        renderGameObjects(0, xOffset, yOffset);
        renderProjectiles(1, xOffset, yOffset);
        renderGameObjects(1, xOffset, yOffset);
        renderPlayers(xOffset, yOffset, 1);
        renderGameObjects(2, xOffset, yOffset);
        renderGameObjects(3, xOffset, yOffset);
        mainContext.fillStyle = "#000";
        mainContext.globalAlpha = 0.09;
        if (xOffset <= 0) {
            mainContext.fillRect(0, 0, -xOffset, maxScreenHeight);
        }
        if (config.mapScale - xOffset <= maxScreenWidth) {
            var tmpY = Math.max(0, -yOffset);
            mainContext.fillRect(config.mapScale - xOffset, tmpY, maxScreenWidth - (config.mapScale - xOffset), maxScreenHeight - tmpY);
        }
        if (yOffset <= 0) {
            mainContext.fillRect(-xOffset, 0, maxScreenWidth + xOffset, -yOffset);
        }
        if (config.mapScale - yOffset <= maxScreenHeight) {
            var tmpX = Math.max(0, -xOffset);
            var tmpMin = 0;
            if (config.mapScale - xOffset <= maxScreenWidth) {
                tmpMin = maxScreenWidth - (config.mapScale - xOffset);
            }
            mainContext.fillRect(tmpX, config.mapScale - yOffset, maxScreenWidth - tmpX - tmpMin, maxScreenHeight - (config.mapScale - yOffset));
        }
        mainContext.globalAlpha = 1;
        mainContext.fillStyle = "rgba(0, 0, 70, 0.35)";
        mainContext.fillRect(0, 0, maxScreenWidth, maxScreenHeight);
        mainContext.strokeStyle = darkOutlineColor;
        for (var i = 0; i < players.length + ais.length; ++i) {
            tmpObj = players[i] || ais[i - players.length];
            if (tmpObj.visible && (tmpObj.skinIndex != 10 || tmpObj == player || tmpObj.team && tmpObj.team == player.team)) {
                var tmpText = (tmpObj.team ? "[" + tmpObj.team + "] " : "") + (tmpObj.name || "");
                if (tmpText != "") {
                    mainContext.font = (tmpObj.nameScale || 30) + "px Hammersmith One";
                    mainContext.fillStyle = "#fff";
                    mainContext.textBaseline = "middle";
                    mainContext.textAlign = "center";
                    mainContext.lineWidth = tmpObj.nameScale ? 11 : 8;
                    mainContext.lineJoin = "round";
                    mainContext.strokeText(tmpText, tmpObj.x - xOffset, tmpObj.y - yOffset - tmpObj.scale - config.nameY);
                    mainContext.fillText(tmpText, tmpObj.x - xOffset, tmpObj.y - yOffset - tmpObj.scale - config.nameY);
                    mainContext.lineJoin = "miter";
                    if (tmpObj.isLeader && iconSprites["crown"].isLoaded) {
                        var tmpS = config.crownIconScale;
                        var tmpX = tmpObj.x - xOffset - tmpS / 2 - mainContext.measureText(tmpText).width / 2 - config.crownPad;
                        mainContext.drawImage(iconSprites["crown"], tmpX, tmpObj.y - yOffset - tmpObj.scale - config.nameY - tmpS / 2 - 5, tmpS, tmpS);
                    }
                    if (tmpObj.iconIndex == 1 && iconSprites["skull"].isLoaded) {
                        var tmpS = config.crownIconScale;
                        var tmpX = tmpObj.x - xOffset - tmpS / 2 + mainContext.measureText(tmpText).width / 2 + config.crownPad;
                        mainContext.drawImage(iconSprites["skull"], tmpX, tmpObj.y - yOffset - tmpObj.scale - config.nameY - tmpS / 2 - 5, tmpS, tmpS);
                    }
                }
                if (tmpObj.health > 0) {
                    mainContext.fillStyle = darkOutlineColor;
                    mainContext.roundRect(tmpObj.x - xOffset - config.healthBarWidth - config.healthBarPad, tmpObj.y - yOffset + tmpObj.scale + config.nameY, config.healthBarWidth * 2 + config.healthBarPad * 2, 17, 8);
                    mainContext.fill();
                    mainContext.fillStyle = tmpObj == player || tmpObj.team && tmpObj.team == player.team ? "#8ecc51" : "#cc5151";
                    mainContext.roundRect(tmpObj.x - xOffset - config.healthBarWidth, tmpObj.y - yOffset + tmpObj.scale + config.nameY + config.healthBarPad, config.healthBarWidth * 2 * (tmpObj.health / tmpObj.maxHealth), 17 - config.healthBarPad * 2, 7);
                    mainContext.fill();
                }
            }
        }
        textManager.update(delta, mainContext, xOffset, yOffset);
        for (var i = 0; i < players.length; ++i) {
            tmpObj = players[i];
            if (tmpObj.visible && tmpObj.chatCountdown > 0) {
                tmpObj.chatCountdown -= delta;
                if (tmpObj.chatCountdown <= 0) {
                    tmpObj.chatCountdown = 0;
                }
                mainContext.font = "32px Hammersmith One";
                var tmpSize = mainContext.measureText(tmpObj.chatMessage);
                mainContext.textBaseline = "middle";
                mainContext.textAlign = "center";
                var tmpX = tmpObj.x - xOffset;
                var tmpY = tmpObj.y - tmpObj.scale - yOffset - 90;
                var tmpH = 47;
                var tmpW = tmpSize.width + 17;
                mainContext.fillStyle = "rgba(0,0,0,0.2)";
                mainContext.roundRect(tmpX - tmpW / 2, tmpY - tmpH / 2, tmpW, tmpH, 6);
                mainContext.fill();
                mainContext.fillStyle = "#fff";
                mainContext.fillText(tmpObj.chatMessage, tmpX, tmpY);
            }
        }
    }
    renderMinimap(delta);
}

function renderProjectiles(layer, xOffset, yOffset) {
    for (var i = 0; i < projectiles.length; ++i) {
        tmpObj = projectiles[i];
        if (tmpObj.active && tmpObj.layer == layer) {
            tmpObj.update(delta);
            if (tmpObj.active && isOnScreen(tmpObj.x - xOffset, tmpObj.y - yOffset, tmpObj.scale)) {
                mainContext.save();
                mainContext.translate(tmpObj.x - xOffset, tmpObj.y - yOffset);
                mainContext.rotate(tmpObj.dir);
                renderProjectile(0, 0, tmpObj, mainContext, 1);
                mainContext.restore();
            }
        }
    }
}

var projectileSprites = {};
function renderProjectile(x, y, obj, ctxt, debug) {
    if (obj.src) {
        var tmpSrc = items.projectiles[obj.indx].src;
        var tmpSprite = projectileSprites[tmpSrc];
        if (!tmpSprite) {
            tmpSprite = new Image();
            tmpSprite.onload = function () {
                this.isLoaded = true;
            };
            tmpSprite.src = "./img/weapons/" + tmpSrc + ".png";
            projectileSprites[tmpSrc] = tmpSprite;
        }
        if (tmpSprite.isLoaded) {
            ctxt.drawImage(tmpSprite, x - obj.scale / 2, y - obj.scale / 2, obj.scale, obj.scale);
        }
    } else if (obj.indx == 1) {
        ctxt.fillStyle = "#939393";
        renderCircle(x, y, obj.scale, ctxt);
    }
}

function renderVolcano() {
    const XOffset = camX - maxScreenWidth / 2;
    const YOffset = camY - maxScreenHeight / 2;
    volcano.animationTime += delta;
    volcano.animationTime %= config.volcanoAnimationDuration;
    const halfDuration = config.volcanoAnimationDuration / 2;
    const lavaMultiplier = 1.7 + Math.abs(halfDuration - volcano.animationTime) / halfDuration * 0.3;
    const lavaScale = config.innerVolcanoScale * lavaMultiplier;
    mainContext.drawImage(volcano.land, volcano.x - config.volcanoScale - XOffset, volcano.y - config.volcanoScale - YOffset, config.volcanoScale * 2, config.volcanoScale * 2);
    mainContext.drawImage(volcano.lava, volcano.x - lavaScale - XOffset, volcano.y - lavaScale - YOffset, lavaScale * 2, lavaScale * 2);
}


function renderWaterBodies(xOffset, yOffset, ctxt, padding) {
    var tmpW = config.riverWidth + padding;
    var tmpY = config.mapScale / 2 - yOffset - tmpW / 2;
    if (tmpY < maxScreenHeight && tmpY + tmpW > 0) {
        ctxt.fillRect(0, tmpY, maxScreenWidth, tmpW);
    }
}
function renderGameObjects(layer, xOffset, yOffset) {
    var tmpSprite;
    var tmpX;
    var tmpY;
    for (let o = 0; o < gameObjects.length; ++o) {
        tmpObj = gameObjects[o];
        if (tmpObj.active) {
            tmpX = tmpObj.x + tmpObj.xWiggle - xOffset;
            tmpY = tmpObj.y + tmpObj.yWiggle - yOffset;
            if (layer == 0) {
                tmpObj.update(delta);
            }
            if (tmpObj.layer == layer && isOnScreen(tmpX, tmpY, tmpObj.scale + (tmpObj.blocker || 0))) {
                mainContext.globalAlpha = tmpObj.hideFromEnemy ? 0.6 : 1;
                if (tmpObj.isItem) {
                    tmpSprite = getItemSprite(tmpObj);
                    mainContext.save();
                    mainContext.translate(tmpX, tmpY);
                    mainContext.rotate(tmpObj.dir);
                    mainContext.drawImage(tmpSprite, -(tmpSprite.width / 2), -(tmpSprite.height / 2));
                    if (tmpObj.blocker) {
                        mainContext.strokeStyle = "#db6e6e";
                        mainContext.globalAlpha = 0.3;
                        mainContext.lineWidth = 4;
                        renderCircle(0, 0, tmpObj.blocker, mainContext, false, true);
                    }
                    mainContext.restore();
                } else if (tmpObj.type === 4) {
                    renderVolcano();
                } else {
                    tmpSprite = getResSprite(tmpObj);
                    mainContext.drawImage(tmpSprite, tmpX - tmpSprite.width / 2, tmpY - tmpSprite.height / 2);
                }
            }
        }
    }
}

function gatherAnimation(sid, didHit, index) {
    tmpObj = findPlayerBySID(sid);
    if (tmpObj) {
        tmpObj.startAnim(didHit, index);
    };
}

function renderPlayers(xOffset, yOffset, zIndex) {
    mainContext.globalAlpha = 1;
    for (var i = 0; i < players.length; ++i) {
        tmpObj = players[i];
        if (tmpObj.zIndex == zIndex) {
            tmpObj.animate(delta);
            if (tmpObj.visible) {
                tmpObj.skinRot += delta * 0.002;
                tmpDir = (tmpObj == player ? getAttackDir() : tmpObj.dir) + tmpObj.dirPlus;
                mainContext.save();
                mainContext.translate(tmpObj.x - xOffset, tmpObj.y - yOffset);
                mainContext.rotate(tmpDir);
                renderPlayer(tmpObj, mainContext);
                mainContext.restore();
            }
        }
    }
}

function renderPlayer(obj, ctxt) {
    ctxt = ctxt || mainContext;
    ctxt.lineWidth = outlineWidth;
    ctxt.lineJoin = "miter";
    var handAngle = Math.PI / 4 * (items.weapons[obj.weaponIndex].armS || 1);
    var oHandAngle = obj.buildIndex < 0 ? items.weapons[obj.weaponIndex].hndS || 1 : 1;
    var oHandDist = obj.buildIndex < 0 ? items.weapons[obj.weaponIndex].hndD || 1 : 1;
    if (obj.tailIndex > 0) {
        renderTail(obj.tailIndex, ctxt, obj);
    }
    if (obj.buildIndex < 0 && !items.weapons[obj.weaponIndex].aboveHand) {
        renderTool(items.weapons[obj.weaponIndex], config.weaponVariants[obj.weaponVariant].src, obj.scale, 0, ctxt);
        if (items.weapons[obj.weaponIndex].projectile != undefined && !items.weapons[obj.weaponIndex].hideProjectile) {
            renderProjectile(obj.scale, 0, items.projectiles[items.weapons[obj.weaponIndex].projectile], mainContext);
        }
    }
    ctxt.fillStyle = config.skinColors[obj.skinColor];
    renderCircle(obj.scale * Math.cos(handAngle), obj.scale * Math.sin(handAngle), 14);
    renderCircle(obj.scale * oHandDist * Math.cos(-handAngle * oHandAngle), obj.scale * oHandDist * Math.sin(-handAngle * oHandAngle), 14);
    if (obj.buildIndex < 0 && items.weapons[obj.weaponIndex].aboveHand) {
        renderTool(items.weapons[obj.weaponIndex], config.weaponVariants[obj.weaponVariant].src, obj.scale, 0, ctxt);
        if (items.weapons[obj.weaponIndex].projectile != undefined && !items.weapons[obj.weaponIndex].hideProjectile) {
            renderProjectile(obj.scale, 0, items.projectiles[items.weapons[obj.weaponIndex].projectile], mainContext);
        }
    }
    if (obj.buildIndex >= 0) {
        var tmpSprite = getItemSprite(items.list[obj.buildIndex]);
        ctxt.drawImage(tmpSprite, obj.scale - items.list[obj.buildIndex].holdOffset, -tmpSprite.width / 2);
    }
    renderCircle(0, 0, obj.scale, ctxt);
    if (obj.skinIndex > 0) {
        ctxt.rotate(Math.PI / 2);
        renderSkin(obj.skinIndex, ctxt, null, obj);
    }
}

var skinSprites = {};
var skinPointers = {};
var tmpSkin;
function renderSkin(index, ctxt, parentSkin, owner) {
    tmpSkin = skinSprites[index];
    if (!tmpSkin) {
        var tmpImage = new Image();
        tmpImage.onload = function () {
            this.isLoaded = true;
            this.onload = null;
        };
        tmpImage.src = "./img/hats/hat_" + index + ".png";
        skinSprites[index] = tmpImage;
        tmpSkin = tmpImage;
    }
    var tmpObj = parentSkin || skinPointers[index];
    if (!tmpObj) {
        for (var i = 0; i < hats.length; ++i) {
            if (hats[i].id == index) {
                tmpObj = hats[i];
                break;
            }
        }
        skinPointers[index] = tmpObj;
    }
    if (tmpSkin.isLoaded) {
        ctxt.drawImage(tmpSkin, -tmpObj.scale / 2, -tmpObj.scale / 2, tmpObj.scale, tmpObj.scale);
    }
    if (!parentSkin && tmpObj.topSprite) {
        ctxt.save();
        ctxt.rotate(owner.skinRot);
        renderSkin(index + "_top", ctxt, tmpObj, owner);
        ctxt.restore();
    }
}

var accessSprites = {};
var accessPointers = {};
function renderTail(index, ctxt, owner) {
    tmpSkin = accessSprites[index];
    if (!tmpSkin) {
        var tmpImage = new Image();
        tmpImage.onload = function () {
            this.isLoaded = true;
            this.onload = null;
        };
        tmpImage.src = "./img/accessories/access_" + index + ".png";
        accessSprites[index] = tmpImage;
        tmpSkin = tmpImage;
    }
    var tmpObj = accessPointers[index];
    if (!tmpObj) {
        for (var i = 0; i < accessories.length; ++i) {
            if (accessories[i].id == index) {
                tmpObj = accessories[i];
                break;
            }
        }
        accessPointers[index] = tmpObj;
    }
    if (tmpSkin.isLoaded) {
        ctxt.save();
        ctxt.translate(-20 - (tmpObj.xOff || 0), 0);
        if (tmpObj.spin) {
            ctxt.rotate(owner.skinRot);
        }
        ctxt.drawImage(tmpSkin, -(tmpObj.scale / 2), -(tmpObj.scale / 2), tmpObj.scale, tmpObj.scale);
        ctxt.restore();
    }
}

var toolSprites = {};
function renderTool(obj, variant, x, y, ctxt) {
    var tmpSrc = obj.src + (variant || "");
    var tmpSprite = toolSprites[tmpSrc];
    if (!tmpSprite) {
        tmpSprite = new Image();
        tmpSprite.onload = function () {
            this.isLoaded = true;
        };
        tmpSprite.src = "./img/weapons/" + tmpSrc + ".png";
        toolSprites[tmpSrc] = tmpSprite;
    }
    if (tmpSprite.isLoaded) {
        ctxt.drawImage(tmpSprite, x + obj.xOff - obj.length / 2, y + obj.yOff - obj.width / 2, obj.length, obj.width);
    }
}

var gameObjectSprites = {};
function getResSprite(obj) {
    var biomeID = obj.y >= config.mapScale - config.snowBiomeTop ? 2 : obj.y <= config.snowBiomeTop ? 1 : 0;
    var tmpIndex = obj.type + "_" + obj.scale + "_" + biomeID;
    var tmpSprite = gameObjectSprites[tmpIndex];
    if (!tmpSprite) {
        var tmpCanvas = document.createElement("canvas");
        tmpCanvas.width = tmpCanvas.height = obj.scale * 2.1 + outlineWidth;
        var tmpContext = tmpCanvas.getContext("2d");
        tmpContext.translate(tmpCanvas.width / 2, tmpCanvas.height / 2);
        tmpContext.rotate(UTILS.randFloat(0, Math.PI));
        tmpContext.strokeStyle = outlineColor;
        tmpContext.lineWidth = outlineWidth;
        if (obj.type == 0) {
            var tmpScale;
            for (var i = 0; i < 2; ++i) {
                tmpScale = tmpObj.scale * (!i ? 1 : 0.5);
                renderStar(tmpContext, 7, tmpScale, tmpScale * 0.7);
                tmpContext.fillStyle = !biomeID ? !i ? "#9ebf57" : "#b4db62" : !i ? "#e3f1f4" : "#fff";
                tmpContext.fill();
                if (!i) {
                    tmpContext.stroke();
                }
            }
        } else if (obj.type == 1) {
            if (biomeID == 2) {
                tmpContext.fillStyle = "#606060";
                renderStar(tmpContext, 6, obj.scale * 0.3, obj.scale * 0.71);
                tmpContext.fill();
                tmpContext.stroke();
                tmpContext.fillStyle = "#89a54c";
                renderCircle(0, 0, obj.scale * 0.55, tmpContext);
                tmpContext.fillStyle = "#a5c65b";
                renderCircle(0, 0, obj.scale * 0.3, tmpContext, true);
            } else {
                renderBlob(tmpContext, 6, tmpObj.scale, tmpObj.scale * 0.7);
                tmpContext.fillStyle = biomeID ? "#e3f1f4" : "#89a54c";
                tmpContext.fill();
                tmpContext.stroke();
                tmpContext.fillStyle = biomeID ? "#6a64af" : "#c15555";
                var tmpRange;
                var berries = 4;
                var rotVal = mathPI2 / berries;
                for (var i = 0; i < berries; ++i) {
                    tmpRange = UTILS.randInt(tmpObj.scale / 3.5, tmpObj.scale / 2.3);
                    renderCircle(tmpRange * Math.cos(rotVal * i), tmpRange * Math.sin(rotVal * i), UTILS.randInt(10, 12), tmpContext);
                }
            }
        } else if (obj.type == 2 || obj.type == 3) {
            tmpContext.fillStyle = obj.type == 2 ? biomeID == 2 ? "#938d77" : "#939393" : "#e0c655";
            renderStar(tmpContext, 3, obj.scale, obj.scale);
            tmpContext.fill();
            tmpContext.stroke();
            tmpContext.fillStyle = obj.type == 2 ? biomeID == 2 ? "#b2ab90" : "#bcbcbc" : "#ebdca3";
            renderStar(tmpContext, 3, obj.scale * 0.55, obj.scale * 0.65);
            tmpContext.fill();
        }
        tmpSprite = tmpCanvas;
        gameObjectSprites[tmpIndex] = tmpSprite;
    }
    return tmpSprite;
}

function renderPolygon(context, sides, size) {
    const lineWidth = context.lineWidth || 0;
    size /= 2;
    context.beginPath();
    let angle = Math.PI * 2 / sides;
    for (let i = 0; i < sides; i++) {
        context.lineTo(size + (size - lineWidth / 2) * Math.cos(angle * i), size + (size - lineWidth / 2) * Math.sin(angle * i));
    }
    context.closePath();
}

function createVolcano() {
    let volcanoDimension = config.volcanoScale * 2;
    let landCanvas = document.createElement("canvas");
    landCanvas.width = volcanoDimension;
    landCanvas.height = volcanoDimension;
    let landContext = landCanvas.getContext("2d");
    landContext.strokeStyle = "#3e3e3e";
    landContext.lineWidth = 11;
    landContext.fillStyle = "#7f7f7f";
    renderPolygon(landContext, 10, volcanoDimension);
    landContext.fill();
    landContext.stroke();
    volcano.land = landCanvas;
    let lavaCanvas = document.createElement("canvas");
    let lavaDimension = config.innerVolcanoScale * 2;
    lavaCanvas.width = lavaDimension;
    lavaCanvas.height = lavaDimension;
    let lavaContext = lavaCanvas.getContext("2d");
    lavaContext.strokeStyle = "#525252";
    lavaContext.lineWidth = 8.8;
    lavaContext.fillStyle = "#f54e16";
    lavaContext.strokeStyle = "#f56f16";
    renderPolygon(lavaContext, 10, lavaDimension);
    lavaContext.fill();
    lavaContext.stroke();
    volcano.lava = lavaCanvas;
}
createVolcano();

var itemSprites = [];
function getItemSprite(obj, asIcon) {
    var tmpSprite = itemSprites[obj.id];
    if (!tmpSprite || asIcon) {
        var tmpCanvas = document.createElement("canvas");
        tmpCanvas.width = tmpCanvas.height = obj.scale * 2.5 + outlineWidth + (items.list[obj.id].spritePadding || 0);
        var tmpContext = tmpCanvas.getContext("2d");
        tmpContext.translate(tmpCanvas.width / 2, tmpCanvas.height / 2);
        tmpContext.rotate(asIcon ? 0 : Math.PI / 2);
        tmpContext.strokeStyle = outlineColor;
        tmpContext.lineWidth = outlineWidth * (asIcon ? tmpCanvas.width / 81 : 1);
        if (obj.name == "apple") {
            tmpContext.fillStyle = "#c15555";
            renderCircle(0, 0, obj.scale, tmpContext);
            tmpContext.fillStyle = "#89a54c";
            var leafDir = -(Math.PI / 2);
            renderLeaf(obj.scale * Math.cos(leafDir), obj.scale * Math.sin(leafDir), 25, leafDir + Math.PI / 2, tmpContext);
        } else if (obj.name == "cookie") {
            tmpContext.fillStyle = "#cca861";
            renderCircle(0, 0, obj.scale, tmpContext);
            tmpContext.fillStyle = "#937c4b";
            var chips = 4;
            var rotVal = mathPI2 / chips;
            var tmpRange;
            for (var i = 0; i < chips; ++i) {
                tmpRange = UTILS.randInt(obj.scale / 2.5, obj.scale / 1.7);
                renderCircle(tmpRange * Math.cos(rotVal * i), tmpRange * Math.sin(rotVal * i), UTILS.randInt(4, 5), tmpContext, true);
            }
        } else if (obj.name == "cheese") {
            tmpContext.fillStyle = "#f4f3ac";
            renderCircle(0, 0, obj.scale, tmpContext);
            tmpContext.fillStyle = "#c3c28b";
            var chips = 4;
            var rotVal = mathPI2 / chips;
            var tmpRange;
            for (var i = 0; i < chips; ++i) {
                tmpRange = UTILS.randInt(obj.scale / 2.5, obj.scale / 1.7);
                renderCircle(tmpRange * Math.cos(rotVal * i), tmpRange * Math.sin(rotVal * i), UTILS.randInt(4, 5), tmpContext, true);
            }
        } else if (obj.name == "wood wall" || obj.name == "stone wall" || obj.name == "castle wall") {
            tmpContext.fillStyle = obj.name == "castle wall" ? "#83898e" : obj.name == "wood wall" ? "#a5974c" : "#939393";
            var sides = obj.name == "castle wall" ? 4 : 3;
            renderStar(tmpContext, sides, obj.scale * 1.1, obj.scale * 1.1);
            tmpContext.fill();
            tmpContext.stroke();
            tmpContext.fillStyle = obj.name == "castle wall" ? "#9da4aa" : obj.name == "wood wall" ? "#c9b758" : "#bcbcbc";
            renderStar(tmpContext, sides, obj.scale * 0.65, obj.scale * 0.65);
            tmpContext.fill();
        } else if (obj.name == "spikes" || obj.name == "greater spikes" || obj.name == "poison spikes" || obj.name == "spinning spikes") {
            tmpContext.fillStyle = obj.name == "poison spikes" ? "#7b935d" : "#939393";
            var tmpScale = obj.scale * 0.6;
            renderStar(tmpContext, obj.name == "spikes" ? 5 : 6, obj.scale, tmpScale);
            tmpContext.fill();
            tmpContext.stroke();
            tmpContext.fillStyle = "#a5974c";
            renderCircle(0, 0, tmpScale, tmpContext);
            tmpContext.fillStyle = "#c9b758";
            renderCircle(0, 0, tmpScale / 2, tmpContext, true);
        } else if (obj.name == "windmill" || obj.name == "faster windmill" || obj.name == "power mill") {
            tmpContext.fillStyle = "#a5974c";
            renderCircle(0, 0, obj.scale, tmpContext);
            tmpContext.fillStyle = "#c9b758";
            renderRectCircle(0, 0, obj.scale * 1.5, 29, 4, tmpContext);
            tmpContext.fillStyle = "#a5974c";
            renderCircle(0, 0, obj.scale * 0.5, tmpContext);
        } else if (obj.name == "mine") {
            tmpContext.fillStyle = "#939393";
            renderStar(tmpContext, 3, obj.scale, obj.scale);
            tmpContext.fill();
            tmpContext.stroke();
            tmpContext.fillStyle = "#bcbcbc";
            renderStar(tmpContext, 3, obj.scale * 0.55, obj.scale * 0.65);
            tmpContext.fill();
        } else if (obj.name == "sapling") {
            for (var i = 0; i < 2; ++i) {
                var tmpScale = obj.scale * (!i ? 1 : 0.5);
                renderStar(tmpContext, 7, tmpScale, tmpScale * 0.7);
                tmpContext.fillStyle = !i ? "#9ebf57" : "#b4db62";
                tmpContext.fill();
                if (!i) tmpContext.stroke();
            }
        } else if (obj.name == "pit trap") {
            tmpContext.fillStyle = "#a5974c";
            renderStar(tmpContext, 3, obj.scale * 1.1, obj.scale * 1.1);
            tmpContext.fill();
            tmpContext.stroke();
            tmpContext.fillStyle = outlineColor;
            renderStar(tmpContext, 3, obj.scale * 0.65, obj.scale * 0.65);
            tmpContext.fill();
        } else if (obj.name == "boost pad") {
            tmpContext.fillStyle = "#7e7f82";
            renderRect(0, 0, obj.scale * 2, obj.scale * 2, tmpContext);
            tmpContext.fill();
            tmpContext.stroke();
            tmpContext.fillStyle = "#dbd97d";
            renderTriangle(obj.scale * 1, tmpContext);
        } else if (obj.name == "turret") {
            tmpContext.fillStyle = "#a5974c";
            renderCircle(0, 0, obj.scale, tmpContext);
            tmpContext.fill();
            tmpContext.stroke();
            tmpContext.fillStyle = "#939393";
            var tmpLen = 50;
            renderRect(0, -tmpLen / 2, obj.scale * 0.9, tmpLen, tmpContext);
            renderCircle(0, 0, obj.scale * 0.6, tmpContext);
            tmpContext.fill();
            tmpContext.stroke();
        } else if (obj.name == "platform") {
            tmpContext.fillStyle = "#cebd5f";
            var tmpCount = 4;
            var tmpS = obj.scale * 2;
            var tmpW = tmpS / tmpCount;
            var tmpX = -(obj.scale / 2);
            for (var i = 0; i < tmpCount; ++i) {
                renderRect(tmpX - tmpW / 2, 0, tmpW, obj.scale * 2, tmpContext);
                tmpContext.fill();
                tmpContext.stroke();
                tmpX += tmpS / tmpCount;
            }
        } else if (obj.name == "healing pad") {
            tmpContext.fillStyle = "#7e7f82";
            renderRect(0, 0, obj.scale * 2, obj.scale * 2, tmpContext);
            tmpContext.fill();
            tmpContext.stroke();
            tmpContext.fillStyle = "#db6e6e";
            renderRectCircle(0, 0, obj.scale * 0.65, 20, 4, tmpContext, true);
        } else if (obj.name == "spawn pad") {
            tmpContext.fillStyle = "#7e7f82";
            renderRect(0, 0, obj.scale * 2, obj.scale * 2, tmpContext);
            tmpContext.fill();
            tmpContext.stroke();
            tmpContext.fillStyle = "#71aad6";
            renderCircle(0, 0, obj.scale * 0.6, tmpContext);
        } else if (obj.name == "blocker") {
            tmpContext.fillStyle = "#7e7f82";
            renderCircle(0, 0, obj.scale, tmpContext);
            tmpContext.fill();
            tmpContext.stroke();
            tmpContext.rotate(Math.PI / 4);
            tmpContext.fillStyle = "#db6e6e";
            renderRectCircle(0, 0, obj.scale * 0.65, 20, 4, tmpContext, true);
        } else if (obj.name == "teleporter") {
            tmpContext.fillStyle = "#7e7f82";
            renderCircle(0, 0, obj.scale, tmpContext);
            tmpContext.fill();
            tmpContext.stroke();
            tmpContext.rotate(Math.PI / 4);
            tmpContext.fillStyle = "#d76edb";
            renderCircle(0, 0, obj.scale * 0.5, tmpContext, true);
        }
        tmpSprite = tmpCanvas;
        if (!asIcon) {
            itemSprites[obj.id] = tmpSprite;
        }
    }
    return tmpSprite;
}

function renderLeaf(x, y, l, r, ctxt) {
    var endX = x + l * Math.cos(r);
    var endY = y + l * Math.sin(r);
    var width = l * 0.4;
    ctxt.moveTo(x, y);
    ctxt.beginPath();
    ctxt.quadraticCurveTo((x + endX) / 2 + width * Math.cos(r + Math.PI / 2), (y + endY) / 2 + width * Math.sin(r + Math.PI / 2), endX, endY);
    ctxt.quadraticCurveTo((x + endX) / 2 - width * Math.cos(r + Math.PI / 2), (y + endY) / 2 - width * Math.sin(r + Math.PI / 2), x, y);
    ctxt.closePath();
    ctxt.fill();
    ctxt.stroke();
}

function renderCircle(x, y, scale, tmpContext, dontStroke, dontFill) {
    tmpContext = tmpContext || mainContext;
    tmpContext.beginPath();
    tmpContext.arc(x, y, scale, 0, Math.PI * 2);
    if (!dontFill) {
        tmpContext.fill();
    }
    if (!dontStroke) {
        tmpContext.stroke();
    }
}

function renderStar(ctxt, spikes, outer, inner) {
    var rot = Math.PI / 2 * 3;
    var x;
    var y;
    var step = Math.PI / spikes;
    ctxt.beginPath();
    ctxt.moveTo(0, -outer);
    for (var i = 0; i < spikes; i++) {
        x = Math.cos(rot) * outer;
        y = Math.sin(rot) * outer;
        ctxt.lineTo(x, y);
        rot += step;
        x = Math.cos(rot) * inner;
        y = Math.sin(rot) * inner;
        ctxt.lineTo(x, y);
        rot += step;
    }
    ctxt.lineTo(0, -outer);
    ctxt.closePath();
}

function renderRect(x, y, w, h, ctxt, stroke) {
    ctxt.fillRect(x - w / 2, y - h / 2, w, h);
    if (!stroke) {
        ctxt.strokeRect(x - w / 2, y - h / 2, w, h);
    }
}

function renderRectCircle(x, y, s, sw, seg, ctxt, stroke) {
    ctxt.save();
    ctxt.translate(x, y);
    seg = Math.ceil(seg / 2);
    for (var i = 0; i < seg; i++) {
        renderRect(0, 0, s * 2, sw, ctxt, stroke);
        ctxt.rotate(Math.PI / seg);
    }
    ctxt.restore();
}

function renderBlob(ctxt, spikes, outer, inner) {
    var rot = Math.PI / 2 * 3;
    var x;
    var y;
    var step = Math.PI / spikes;
    var tmpOuter;
    ctxt.beginPath();
    ctxt.moveTo(0, -inner);
    for (var i = 0; i < spikes; i++) {
        tmpOuter = UTILS.randInt(outer + 0.9, outer * 1.2);
        ctxt.quadraticCurveTo(Math.cos(rot + step) * tmpOuter, Math.sin(rot + step) * tmpOuter, Math.cos(rot + step * 2) * inner, Math.sin(rot + step * 2) * inner);
        rot += step * 2;
    }
    ctxt.lineTo(0, -inner);
    ctxt.closePath();
}

function renderTriangle(s, ctx) {
    ctx = ctx || mainContext;
    var h = s * (Math.sqrt(3) / 2);
    ctx.beginPath();
    ctx.moveTo(0, -h / 2);
    ctx.lineTo(-s / 2, h / 2);
    ctx.lineTo(s / 2, h / 2);
    ctx.lineTo(0, -h / 2);
    ctx.fill();
    ctx.closePath();
}

function prepareMenuBackground() {
    const tmpMid = config.mapScale / 2;
    objectManager.add(0, tmpMid, tmpMid + 200, 0, config.treeScales[3], 0);
    objectManager.add(1, tmpMid, tmpMid - 480, 0, config.treeScales[3], 0);
    objectManager.add(2, tmpMid + 300, tmpMid + 450, 0, config.treeScales[3], 0);
    objectManager.add(3, tmpMid - 950, tmpMid - 130, 0, config.treeScales[2], 0);
    objectManager.add(4, tmpMid - 750, tmpMid - 400, 0, config.treeScales[3], 0);
    objectManager.add(5, tmpMid - 700, tmpMid + 400, 0, config.treeScales[2], 0);
    objectManager.add(6, tmpMid + 800, tmpMid - 200, 0, config.treeScales[3], 0);
    objectManager.add(7, tmpMid - 260, tmpMid + 340, 0, config.bushScales[3], 1);
    objectManager.add(8, tmpMid + 760, tmpMid + 310, 0, config.bushScales[3], 1);
    objectManager.add(9, tmpMid - 800, tmpMid + 100, 0, config.bushScales[3], 1);
    objectManager.add(10, tmpMid - 800, tmpMid + 300, 0, items.list[4].scale, items.list[4].id, items.list[10]);
    objectManager.add(11, tmpMid + 650, tmpMid - 390, 0, items.list[4].scale, items.list[4].id, items.list[10]);
    objectManager.add(12, tmpMid - 400, tmpMid - 450, 0, config.rockScales[2], 2);
}

function loadGameObject(data) {
    for (var i = 0; i < data.length;) {
        objectManager.add(data[i], data[i + 1], data[i + 2], data[i + 3], data[i + 4], data[i + 5], items.list[data[i + 6]], true, data[i + 7] >= 0 ? {
            sid: data[i + 7]
        } : null);
        i += 8;
    }
}
function wiggleGameObject(dir, sid) {
    tmpObj = findObjectBySid(sid);
    if (tmpObj && tmpObj.type !== 4) {
        tmpObj.xWiggle += config.gatherWiggle * Math.cos(dir);
        tmpObj.yWiggle += config.gatherWiggle * Math.sin(dir);
    }
}
function shootTurret(sid, dir) {
    tmpObj = findObjectBySid(sid);
    if (tmpObj) {
        tmpObj.dir = dir;
        tmpObj.xWiggle += config.gatherWiggle * Math.cos(dir + Math.PI);
        tmpObj.yWiggle += config.gatherWiggle * Math.sin(dir + Math.PI);
    }
}
function addProjectile(x, y, dir, range, speed, indx, layer, sid) {
    if (inWindow) {
        projectileManager.addProjectile(x, y, dir, range, speed, indx, null, null, layer).sid = sid;
    }
}
function remProjectile(sid, range) {
    for (var i = 0; i < projectiles.length; ++i) {
        if (projectiles[i].sid == sid) {
            projectiles[i].range = range;
        }
    }
}
function animateAI(sid) {
    tmpObj = findAIBySID(sid);
    if (tmpObj) {
        tmpObj.startAnim();
    }
}
function loadAI(data) {
    for (var i = 0; i < ais.length; ++i) {
        ais[i].forcePos = !ais[i].visible;
        ais[i].visible = false;
    }
    if (data) {
        var tmpTime = Date.now();
        for (var i = 0; i < data.length;) {
            tmpObj = findAIBySID(data[i]);
            if (tmpObj) {
                tmpObj.index = data[i + 1];
                tmpObj.t1 = tmpObj.t2 === void 0 ? tmpTime : tmpObj.t2;
                tmpObj.t2 = tmpTime;
                tmpObj.x1 = tmpObj.x;
                tmpObj.y1 = tmpObj.y;
                tmpObj.x2 = data[i + 2];
                tmpObj.y2 = data[i + 3];
                tmpObj.d1 = tmpObj.d2 === void 0 ? data[i + 4] : tmpObj.d2;
                tmpObj.d2 = data[i + 4];
                tmpObj.health = data[i + 5];
                tmpObj.dt = 0;
                tmpObj.visible = true;
            } else {
                tmpObj = aiManager.spawn(data[i + 2], data[i + 3], data[i + 4], data[i + 1]);
                tmpObj.x2 = tmpObj.x;
                tmpObj.y2 = tmpObj.y;
                tmpObj.d2 = tmpObj.dir;
                tmpObj.health = data[i + 5];
                if (!aiManager.aiTypes[data[i + 1]].name) {
                    tmpObj.name = config.cowNames[data[i + 6]];
                }
                tmpObj.forcePos = true;
                tmpObj.sid = data[i];
                tmpObj.visible = true;
            }
            i += 7;
        }
    }
}

var aiSprites = {};
function renderAI(obj, ctxt) {
    var tmpIndx = obj.index;
    var tmpSprite = aiSprites[tmpIndx];
    if (!tmpSprite) {
        var tmpImg = new Image();
        tmpImg.onload = function () {
            this.isLoaded = true;
            this.onload = null;
        };
        tmpImg.src = "./img/animals/" + obj.src + ".png";
        tmpSprite = tmpImg;
        aiSprites[tmpIndx] = tmpSprite;
    }
    if (tmpSprite.isLoaded) {
        var tmpScale = obj.scale * 1.2 * (obj.spriteMlt || 1);
        ctxt.drawImage(tmpSprite, -tmpScale, -tmpScale, tmpScale * 2, tmpScale * 2);
    }
}
function isOnScreen(x, y, s) {
    return x + s >= 0 && x - s <= maxScreenWidth && y + s >= 0 && y - s <= maxScreenHeight;
}

function addPlayer(data, isYou) {
    var tmpPlayer = findPlayerByID(data[0]);
    if (!tmpPlayer) {
        tmpPlayer = new Player(data[0], data[1], config, UTILS, projectileManager, objectManager, players, ais, items, hats, accessories);
        players.push(tmpPlayer);
    }
    tmpPlayer.spawn(isYou ? moofoll : null);
    tmpPlayer.visible = false;
    tmpPlayer.x2 = undefined;
    tmpPlayer.y2 = undefined;
    tmpPlayer.setData(data);
    if (isYou) {
        player = tmpPlayer;
        camX = player.x;
        camY = player.y;
        updateItems();
        updateStatusDisplay();
        updateAge();
        updateUpgrades(0);
        gameUI.style.display = "block";
    }
}

function removePlayer(id) {
    for (var i = 0; i < players.length; i++) {
        if (players[i].id == id) {
            players.splice(i, 1);
            break;
        }
    }
}
function updateItemCounts(index, value) {
    if (player) {
        player.itemCounts[index] = value;
    }
}
function updatePlayerValue(index, value, updateView) {
    if (player) {
        player[index] = value;
        if (updateView) {
            updateStatusDisplay();
        }
    }
}
function updateHealth(sid, value) {
    tmpObj = findPlayerBySID(sid);
    if (tmpObj) {
        tmpObj.health = value;
    }
}

function updatePlayers(data) {
    var tmpTime = Date.now();
    for (var i = 0; i < players.length; ++i) {
        players[i].forcePos = !players[i].visible;
        players[i].visible = false;
    }
    for (var i = 0; i < data.length;) {
        tmpObj = findPlayerBySID(data[i]);
        if (tmpObj) {
            tmpObj.t1 = tmpObj.t2 === void 0 ? tmpTime : tmpObj.t2;
            tmpObj.t2 = tmpTime;
            tmpObj.x1 = tmpObj.x;
            tmpObj.y1 = tmpObj.y;
            tmpObj.x2 = data[i + 1];
            tmpObj.y2 = data[i + 2];
            tmpObj.d1 = tmpObj.d2 === void 0 ? data[i + 3] : tmpObj.d2;
            tmpObj.d2 = data[i + 3];
            tmpObj.dt = 0;
            tmpObj.buildIndex = data[i + 4];
            tmpObj.weaponIndex = data[i + 5];
            tmpObj.weaponVariant = data[i + 6];
            tmpObj.team = data[i + 7];
            tmpObj.isLeader = data[i + 8];
            tmpObj.skinIndex = data[i + 9];
            tmpObj.tailIndex = data[i + 10];
            tmpObj.iconIndex = data[i + 11];
            tmpObj.zIndex = data[i + 12];
            tmpObj.visible = true;
        }
        i += 13;
    }
    if (player && inGame) {
    }
}

function findPlayerByID(id) {
    for (var i = 0; i < players.length; ++i) {
        if (players[i].id == id) {
            return players[i];
        }
    }
    return null;
}
function findPlayerBySID(sid) {
    for (var i = 0; i < players.length; ++i) {
        if (players[i].sid == sid) {
            return players[i];
        }
    }
    return null;
}
function findAIBySID(sid) {
    for (var i = 0; i < ais.length; ++i) {
        if (ais[i].sid == sid) {
            return ais[i];
        }
    }
    return null;
}
function findObjectBySid(sid) {
    for (var i = 0; i < gameObjects.length; ++i) {
        if (gameObjects[i].sid == sid) {
            return gameObjects[i];
        }
    }
    return null;
}
var lastPing = -1;
function pingSocketResponse() {
    var pingTime = Date.now() - lastPing;
    window.pingTime = pingTime;
    pingDisplay.innerText = "Ping: " + pingTime + "\xA0ms";
}

let pingTimeout;
function pingSocket() {
    if (pingTimeout) {
        clearTimeout(pingTimeout);
    }
    if (socketReady()) {
        lastPing = Date.now();
        io.send("0");
    }
    pingTimeout = setTimeout(pingSocket, 2500);
}
function serverShutdownNotice(countdown) {
    if (countdown < 0) return;
    var minutes = Math.floor(countdown / 60);
    var seconds = countdown % 60;
    seconds = ("0" + seconds).slice(-2);
    shutdownDisplay.innerText = "Server restarting in " + minutes + ":" + seconds;
    shutdownDisplay.hidden = false;
}

window.requestAnimFrame = function () {
    return window.requestAnimationFrame || window.webkitRequestAnimationFrame || window.mozRequestAnimationFrame || function (callback) {
        window.setTimeout(callback, 1000 / 60);
    };
}();
function doUpdate() {
    now = Date.now();
    delta = now - lastUpdate;
    lastUpdate = now;
    updateGame();
    requestAnimFrame(doUpdate);
}
prepareMenuBackground();
doUpdate()
function openLink(e) {
    window.open(e, "_blank");
}
window.openLink = openLink;
window.aJoinReq = aJoinReq;
window.follmoo = follmoo;
window.kickFromClan = kickFromClan;
window.sendJoin = sendJoin;
window.leaveAlliance = leaveAlliance;
window.createAlliance = createAlliance;
window.storeBuy = storeBuy;
window.storeEquip = storeEquip;
window.showItemInfo = showItemInfo;
window.selectSkinColor = selectSkinColor;
window.changeStoreIndex = changeStoreIndex;
window.config = config;