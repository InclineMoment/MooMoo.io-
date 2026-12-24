"use strict";

window.loadedScript = true;
// -- orig var isProd = location.hostname !== "127.0.0.1" && !location.hostname.startsWith("192.168.");
var isProd = false;
require("./src/js/libs/modernizr");
var io = require("./src/js/data/io-client");
var UTILS = require("./src/js/libs/utils");
var animText = require("./src/js/libs/animText");
var config = require("./src/js/config");
var GameObject = require("./src/js/data/gameObject");
var items = require("./src/js/data/items");
var MapManager = require("./src/js/data/MapManager");
var ObjectManager = require("./src/js/data/objectManager");
var Player = require("./src/js/data/player");
var store = require("./src/js/data/store");
var Projectile = require("./src/js/data/projectile");
var ProjectileManager = require("./src/js/data/projectileManager");
var SoundManager = require("./src/js/libs/soundManager").obj;
var textManager = new animText.TextManager();
var VultrClient = require("./src/js/vultr/vultrClient");
var vultrClient = new VultrClient("localhost", 3000, config.maxPlayers, 5, false);
vultrClient.debugLog = false; // SOCKET & CONNECTION:
var startedConnecting = false;
var pingInterval = null;
function connectSocketIfReady() {
    // MAKE SURE IT'S READY:
    if (!didLoad || !captchaReady) {
        return;
    }
    startedConnecting = true;
    window.grecaptcha.execute("6LevKusUAAAAAAFknhlV8sPtXAk5Z5dGP5T2FYIZ", {
        action: "homepage"
    }).then(function (token) {
        // CONNECT SOCKET:
        connectSocket(token);
    });
}
function connectSocket(token) {
    vultrClient.start(function (address, port, gameIndex) {
        var mode = (new URLSearchParams(location.search).get("") || "moomoo.io").split("/")[0];
        var server = vultrClient.server;
        var serverId = vultrClient.stripRegion(server.region) + ":" + server.index + ":" + gameIndex;
        var wsAddress = "wss://" + location.host + "/?=" + mode + "&server=" + serverId + "&token=" + encodeURIComponent(token);
        io.connect(wsAddress, function (error) {
            if (error) {
                disconnect(error);
                return;
            }
            pingSocket();
            setInterval(() => pingSocket(), 1000);
            if (error) {
                disconnect(error);
            } else {
                if (pingInterval !== null) {
                    clearInterval(pingInterval);
                }

                pingSocket();

                pingInterval = setInterval(function () {
                    if (!io.connected) {
                        clearInterval(pingInterval);
                        pingInterval = null;
                        return;
                    }

                    pingSocket();
                }, 1000);

                enterGameButton.onclick = UTILS.checkTrusted(function () {
                    enterGame();
                });
                UTILS.hookTouchEvents(enterGameButton);
                promoImageButton.onclick = UTILS.checkTrusted(function () {
                    openLink("https://krunker.io/?play=SquidGame_KB");
                });
                UTILS.hookTouchEvents(promoImageButton);
                joinPartyButton.onclick = UTILS.checkTrusted(function () {
                    setTimeout(function () {
                        var currentKey = serverBrowser.value;
                        var key = prompt("party key", currentKey);

                        if (key) {
                            window.onbeforeunload = undefined;

                            var mode = new URLSearchParams(location.search).get("") || "moomoo.io";
                            mode = mode.split("/?")[0];

                            var params = new URLSearchParams();
                            params.set("", mode);
                            params.set("server", key);

                            window.location.href = "/api?" + params.toString();
                        }
                    }, 10);
                });
                UTILS.hookTouchEvents(joinPartyButton);
                settingsButton.onclick = UTILS.checkTrusted(function () {
                    if (guideCard.classList.contains("showing")) {
                        guideCard.classList.remove("showing");
                        settingsButtonTitle.innerText = "Settings";
                    } else {
                        guideCard.classList.add("showing");
                        settingsButtonTitle.innerText = "Close";
                    }
                });
                UTILS.hookTouchEvents(settingsButton);
                allianceButton.onclick = UTILS.checkTrusted(function () {
                    resetMoveDir();
                    if (allianceMenu.style.display != "block") {
                        showAllianceMenu();
                    } else {
                        allianceMenu.style.display = "none";
                    }
                });
                UTILS.hookTouchEvents(allianceButton);
                storeButton.onclick = UTILS.checkTrusted(function () {
                    if (storeMenu.style.display != "block") {
                        storeMenu.style.display = "block";
                        allianceMenu.style.display = "none";
                        closeChat();
                        generateStoreList();
                    } else {
                        storeMenu.style.display = "none";
                    }
                });
                UTILS.hookTouchEvents(storeButton);
                chatButton.onclick = UTILS.checkTrusted(function () {
                    toggleChat();
                });
                UTILS.hookTouchEvents(chatButton);
                mapDisplay.onclick = UTILS.checkTrusted(function () {
                    sendAutoGather();
                });
                UTILS.hookTouchEvents(mapDisplay);
                (function () {
                    for (var i = 0; i < icons.length; ++i) {
                        var tmpSprite = new Image();
                        tmpSprite.onload = function () {
                            this.isLoaded = true;
                        };
                        tmpSprite.src = ".././img/icons/" + icons[i] + ".png";
                        iconSprites[icons[i]] = tmpSprite;
                    }
                })();
                loadingText.style.display = "none";
                menuCardHolder.style.display = "block";
                nameInput.value = getSavedVal("moo_name") || "";
                (function () {
                    var savedNativeValue = getSavedVal("native_resolution");
                    setUseNativeResolution(savedNativeValue ? savedNativeValue == "true" : typeof cordova != "undefined");
                    showPing = getSavedVal("show_ping") == "true";
                    pingDisplay.hidden = !showPing;
                    getSavedVal("moo_moosic");
                    setInterval(function () {
                        if (window.cordova) {
                            document.getElementById("downloadButtonContainer").classList.add("cordova");
                            document.getElementById("mobileDownloadButtonContainer").classList.add("cordova");
                        }
                    }, 1000);
                    updateSkinColorPicker();
                    UTILS.removeAllChildren(actionBar);
                    for (var i = 0; i < items.weapons.length + items.list.length; ++i) {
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
                        })(i);
                    }
                    for (i = 0; i < items.list.length + items.weapons.length; ++i) {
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
                                    tmpContext.drawImage(this, -tmpCanvas.width * tmpMlt * config.iconPad * tmpPad / 2, -tmpCanvas.height * tmpMlt * config.iconPad / 2, tmpCanvas.width * tmpMlt * tmpPad * config.iconPad, tmpCanvas.height * tmpMlt * config.iconPad);
                                    tmpContext.fillStyle = "rgba(0, 0, 70, 0.1)";
                                    tmpContext.globalCompositeOperation = "source-atop";
                                    tmpContext.fillRect(-tmpCanvas.width / 2, -tmpCanvas.height / 2, tmpCanvas.width, tmpCanvas.height);
                                    document.getElementById("actionBarItem" + i).style.backgroundImage = "url(" + tmpCanvas.toDataURL() + ")";
                                };
                                tmpSprite.src = ".././img/weapons/" + items.weapons[i].src + ".png";
                                (tmpUnit = document.getElementById("actionBarItem" + i)).onmouseover = UTILS.checkTrusted(function () {
                                    showItemInfo(items.weapons[i], true);
                                });
                                tmpUnit.onclick = UTILS.checkTrusted(function () {
                                    selectBuild(i, true);
                                });
                                UTILS.hookTouchEvents(tmpUnit);
                            } else {
                                tmpSprite = getItemSprite(items.list[i - items.weapons.length], true);
                                var tmpUnit;
                                var tmpScale = Math.min(tmpCanvas.width - config.iconPadding, tmpSprite.width);
                                tmpContext.globalAlpha = 1;
                                tmpContext.drawImage(tmpSprite, -tmpScale / 2, -tmpScale / 2, tmpScale, tmpScale);
                                tmpContext.fillStyle = "rgba(0, 0, 70, 0.1)";
                                tmpContext.globalCompositeOperation = "source-atop";
                                tmpContext.fillRect(-tmpScale / 2, -tmpScale / 2, tmpScale, tmpScale);
                                document.getElementById("actionBarItem" + i).style.backgroundImage = "url(" + tmpCanvas.toDataURL() + ")";
                                (tmpUnit = document.getElementById("actionBarItem" + i)).onmouseover = UTILS.checkTrusted(function () {
                                    showItemInfo(items.list[i - items.weapons.length]);
                                });
                                tmpUnit.onclick = UTILS.checkTrusted(function () {
                                    selectBuild(i - items.weapons.length);
                                });
                                UTILS.hookTouchEvents(tmpUnit);
                            }
                        })(i);
                    }
                    nameInput.ontouchstart = UTILS.checkTrusted(function (e) {
                        e.preventDefault();
                        var newValue = prompt("enter name", e.currentTarget.value);
                        if (newValue) {
                            e.currentTarget.value = newValue.slice(0, 15);
                        }
                    });
                    nativeResolutionCheckbox.checked = useNativeResolution;
                    nativeResolutionCheckbox.onchange = UTILS.checkTrusted(function (e) {
                        setUseNativeResolution(e.target.checked);
                    });
                    showPingCheckbox.checked = showPing;
                    showPingCheckbox.onchange = UTILS.checkTrusted(function (e) {
                        showPing = showPingCheckbox.checked;
                        pingDisplay.hidden = !showPing;
                        saveVal("show_ping", showPing ? "true" : "false");
                    });
                })();
            }
        }, {
            id: setInitData,
            d: disconnect,
            1: setupGame,
            2: addPlayer,
            4: removePlayer,
            33: updatePlayers,
            5: updateLeaderboard,
            6: loadGameObject,
            a: loadAI,
            aa: animateAI,
            7: gatherAnimation,
            8: wiggleGameObject,
            sp: shootTurret,
            9: updatePlayerValue,
            h: updateHealth,
            11: killPlayer,
            12: killObject,
            13: killObjects,
            14: updateItemCounts,
            15: updateAge,
            16: updateUpgrades,
            17: updateItems,
            18: addProjectile,
            19: remProjectile,
            20: serverShutdownNotice,
            ac: addAlliance,
            ad: deleteAlliance,
            an: allianceNotification,
            st: setPlayerTeam,
            sa: setAlliancePlayers,
            us: updateStoreItems,
            ch: receiveChat,
            mm: updateMinimap,
            t: showText,
            p: pingMap,
            pp: pingSocketResponse,
        });
        // SERVER LIST:
        setupServerStatus();
        // CHECK AGAIN AFTER DELAY:
        setTimeout(() => updateServerList(), 3 * 1000);
    }, function (error) {
        console.error("Vultr error:", error);
        alert("Error:\n" + error);
        showLoadingText("disconnected");
    });
}

var canStore;
var Sound = new SoundManager(config, UTILS);
var mathPI = Math.PI;
var mathPI2 = mathPI * 2;
// STORAGE:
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
}; // REOUNDED RECTANGLE:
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
if (typeof Storage !== "undefined") {
    canStore = true;
}
// GLOBALS:
var useNativeResolution;
var showPing;
var delta;
var now;
var lastSent;
var attackState;
var player;
var playerSID;
var tmpObj;
var camX;
var camY;
var tmpDir;
var screenWidth;
var screenHeight;
var moofoll = getSavedVal("moofoll");
var pixelDensity = 1;
var lastUpdate = Date.now();
var ais = [];
var players = [];
var alliances = [];
var gameObjects = [];
var projectiles = [];
var projectileManager = new ProjectileManager(Projectile, projectiles, players, ais, objectManager, items, config, UTILS);
var AiManager = require("./src/js/data/aiManager");
var AI = require("./src/js/data/ai");
var aiManager = new AiManager(ais, AI, players, items, null, config, UTILS);
var waterMult = 1;
var waterPlus = 0;
var mouseX = 0;
var mouseY = 0;
var controllingTouch = {
    id: -1,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0
};
var attackingTouch = {
    id: -1,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0
};
var skinColor = 0;
var maxScreenWidth = config.maxScreenWidth;
var maxScreenHeight = config.maxScreenHeight;
var inGame = false;
var adContainer = document.getElementById("ad-container");
var mainMenu = document.getElementById("mainMenu");
var enterGameButton = document.getElementById("enterGame");
var promoImageButton = document.getElementById("promoImg");
var partyButton = document.getElementById("partyButton");
var joinPartyButton = document.getElementById("joinPartyButton");
var settingsButton = document.getElementById("settingsButton");
var settingsButtonTitle = settingsButton.getElementsByTagName("span")[0];
var allianceButton = document.getElementById("allianceButton");
var storeButton = document.getElementById("storeButton");
var chatButton = document.getElementById("chatButton");
var gameCanvas = document.getElementById("gameCanvas");
var mainContext = gameCanvas.getContext("2d");
var serverBrowser = document.getElementById("serverBrowser");
var nativeResolutionCheckbox = document.getElementById("nativeResolution");
var showPingCheckbox = document.getElementById("showPing");
var playMusic = document.getElementById("playMusic");
var pingDisplay = document.getElementById("pingDisplay");
var shutdownDisplay = document.getElementById("shutdownDisplay");
var menuCardHolder = document.getElementById("menuCardHolder");
var guideCard = document.getElementById("guideCard");
var loadingText = document.getElementById("loadingText");
var gameUI = document.getElementById("gameUI");
var actionBar = document.getElementById("actionBar");
var scoreDisplay = document.getElementById("scoreDisplay");
var foodDisplay = document.getElementById("foodDisplay");
var woodDisplay = document.getElementById("woodDisplay");
var stoneDisplay = document.getElementById("stoneDisplay");
var killCounter = document.getElementById("killCounter");
var leaderboardData = document.getElementById("leaderboardData");
var nameInput = document.getElementById("nameInput");
var itemInfoHolder = document.getElementById("itemInfoHolder");
var ageText = document.getElementById("ageText");
var ageBarBody = document.getElementById("ageBarBody");
var upgradeHolder = document.getElementById("upgradeHolder");
var upgradeCounter = document.getElementById("upgradeCounter");
var allianceMenu = document.getElementById("allianceMenu");
var allianceHolder = document.getElementById("allianceHolder");
var allianceManager = document.getElementById("allianceManager");
var mapDisplay = document.getElementById("mapDisplay");
var diedText = document.getElementById("diedText");
var skinColorHolder = document.getElementById("skinColorHolder");
var mapContext = mapDisplay.getContext("2d");
mapDisplay.width = 300;
mapDisplay.height = 300;
var storeMenu = document.getElementById("storeMenu");
var storeHolder = document.getElementById("storeHolder");
var noticationDisplay = document.getElementById("noticationDisplay");
var hats = store.hats;
var accessories = store.accessories;
var objectManager = new ObjectManager(GameObject, gameObjects, UTILS, config);
var outlineColor = "#525252";
var darkOutlineColor = "#3d3f42";
function setInitData(data) {
    alliances = data.teams;
}
var featuredYoutuber = document.getElementById("featuredYoutube");
var youtuberList = [{
    name: "Corrupt X",
    link: "https://www.youtube.com/channel/UC0UH2LfQvBSeH24bmtbmITw"
}, {
    name: "Tweak Big",
    link: "https://www.youtube.com/channel/UCbwvzJ38AndDTkoX8sD9YOw"
}, {
    name: "Arena Closer",
    link: "https://www.youtube.com/channel/UCazucVSJqW-kiHMIhQhD-QQ"
}, {
    name: "Godenot",
    link: "https://www.youtube.com/user/SirGodenot"
}, {
    name: "RajNoobTV",
    link: "https://www.youtube.com/channel/UCVLo9brXBWrCttMaGzvm0-Q"
}, {
    name: "TomNotTom",
    link: "https://www.youtube.com/channel/UC7z97RgHFJRcv2niXgArBDw"
}, {
    name: "Nation",
    link: "https://www.youtube.com/channel/UCSl-MBn3qzjrIvLNESQRk-g"
}, {
    name: "Pidyohago",
    link: "https://www.youtube.com/channel/UC04p8Mg8nDaDx04A9is2B8Q"
}, {
    name: "Enigma",
    link: "https://www.youtube.com/channel/UC5HhLbs3sReHo8Bb9NDdFrg"
}, {
    name: "Bauer",
    link: "https://www.youtube.com/channel/UCwU2TbJx3xTSlPqg-Ix3R1g"
}, {
    name: "iStealth",
    link: "https://www.youtube.com/channel/UCGrvlEOsQFViZbyFDE6t69A"
}, {
    name: "SICKmania",
    link: "https://www.youtube.com/channel/UCvVI98ezn4TpX5wDMZjMa3g"
}, {
    name: "LightThief",
    link: "https://www.youtube.com/channel/UCj6C_tiDeATiKd3GX127XoQ"
}, {
    name: "Fortish",
    link: "https://www.youtube.com/channel/UCou6CLU-szZA3Tb340TB9_Q"
}, {
    name: "巧克力",
    link: "https://www.youtube.com/channel/UCgL6J6oL8F69vm-GcPScmwg"
}, {
    name: "i Febag",
    link: "https://www.youtube.com/channel/UCiU6WZwiKbsnt5xmwr0OFbg"
}, {
    name: "GoneGaming",
    link: "https://www.youtube.com/channel/UCOcQthRanYcwYY0XVyVeK0g"
}];
var tmpYoutuber = youtuberList[UTILS.randInt(0, youtuberList.length - 1)];
featuredYoutuber.innerHTML = "<a target='_blank' class='ytLink' href='" + tmpYoutuber.link + "'><i class='material-icons' style='vertical-align: top;'>&#xE064;</i> " + tmpYoutuber.name + "</a>";
var inWindow = true;
var didLoad = false;
var captchaReady = false;
function disconnect(reason) {
    if (pingInterval !== null) {
        clearInterval(pingInterval);
        pingInterval = null;
    }

    io.close();
    showLoadingText(reason);
}
function showLoadingText(text) {
    mainMenu.style.display = "block";
    gameUI.style.display = "none";
    menuCardHolder.style.display = "none";
    diedText.style.display = "none";
    loadingText.style.display = "block";
    loadingText.innerHTML = text + "<a href='javascript:window.location.href=window.location.href' class='ytLink'>reload</a>";
}
window.onblur = function () {
    inWindow = false;
};
window.onfocus = function () {
    inWindow = true;
    if (player && player.alive) {
        resetMoveDir();
    }
};
window.onload = function () {
    didLoad = true;
    captchaReady = true;
    connectSocketIfReady();
    setTimeout(function () {
        if (!startedConnecting) {
            alert("Captcha failed to load");
            window.location.reload();
        }
    }, 20000);
};
window.captchaCallback = function () {
    captchaReady = true;
    connectSocketIfReady();
};

gameCanvas.oncontextmenu = function () {
    return false;
};
function setupServerStatus() {
    var altServerText;
    var altServerURL;
    var tmpHTML = "";
    var overallTotal = 0;
    for (var region in vultrClient.servers) {
        for (var serverList = vultrClient.servers[region], totalPlayers = 0, i = 0; i < serverList.length; i++) {
            for (var j = 0; j < serverList[i].games.length; j++) {
                totalPlayers += serverList[i].games[j].playerCount;
            }
        }
        overallTotal += totalPlayers;
        var regionName = vultrClient.regionInfo[region].name;
        tmpHTML += "<option disabled>" + regionName + " - " + totalPlayers + " players</option>";
        for (var serverIndex = 0; serverIndex < serverList.length; serverIndex++) {
            for (var server = serverList[serverIndex], gameIndex = 0; gameIndex < server.games.length; gameIndex++) {
                var game = server.games[gameIndex];
                var adjustedIndex = server.index * 1 + gameIndex + 1;
                var isSelected = vultrClient.server && vultrClient.server.region === server.region && vultrClient.server.index === server.index && vultrClient.gameIndex == gameIndex;
                var serverLabel = regionName + " " + adjustedIndex + " [" + Math.min(game.playerCount, config.maxPlayers) + "/" + config.maxPlayers + "]";
                let serverID = vultrClient.stripRegion(region) + ":" + serverIndex + ":" + gameIndex;
                if (isSelected) {
                    partyButton.getElementsByTagName("span")[0].innerText = serverID;
                }
                tmpHTML += "<option value='" + serverID + "' " + (isSelected ? "selected" : "") + ">" + serverLabel + "</option>";
            }
        }
        tmpHTML += "<option disabled></option>";
    }
    tmpHTML += "<option disabled>All Servers - " + overallTotal + " players</option>";
    serverBrowser.innerHTML = tmpHTML;
    var currentMode = (new URLSearchParams(location.search).get("") || "moomoo.io").split("/")[0];
    if (currentMode === "sandbox.moomoo.io") {
        altServerText = "Back to MooMoo";
        altServerURL = "/api?=moomoo.io";
    } else {
        altServerText = "Try the sandbox";
        altServerURL = "/api?=sandbox.moomoo.io";
    }
    document.getElementById("altServer").innerHTML = "<a href='" + altServerURL + "'>" + altServerText + "<i class='material-icons' style='font-size:10px;vertical-align:middle'>arrow_forward_ios</i></a>";
}
function updateServerList() {
    var xmlhttp = new XMLHttpRequest();
    xmlhttp.onreadystatechange = function () {
        if (this.readyState == 4) {
            if (this.status == 200) {
                window.vultr = JSON.parse(this.responseText);
                vultrClient.processServers(vultr.servers);
                setupServerStatus();
            } else {
                console.error("Failed to load server data with status code:", this.status);
            }
        }
    };
    xmlhttp.open("GET", "/serverData", true);
    xmlhttp.send();
}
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
        if (isStoreItem); else if (isWeapon) {
            UTILS.generateElement({
                class: "itemInfoReq",
                text: item.type ? "secondary" : "primary",
                parent: itemInfoHolder
            });
        } else {
            for (var i = 0; i < item.req.length; i += 2) {
                UTILS.generateElement({
                    class: "itemInfoReq",
                    html: item.req[i] + "<span class='itemInfoReqVal'> x" + item.req[i + 1] + "</span>",
                    parent: itemInfoHolder
                });
            }
            if (item.group.limit) {
                UTILS.generateElement({
                    class: "itemInfoLmt",
                    text: (player.itemCounts[item.group.id] || 0) + "/" + item.group.limit,
                    parent: itemInfoHolder
                });
            }
        }
    } else {
        itemInfoHolder.classList.remove("visible");
    }
}

var lastDeath;
var minimapData;
var mapMarker;
var allianceNotifications = [];
var alliancePlayers = [];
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
    if (allianceMenu.style.display == "block") {
        showAllianceMenu();
    }
}
function setPlayerTeam(team, isOwner) {
    if (player) {
        player.team = team;
        player.isOwner = isOwner;
        if (allianceMenu.style.display == "block") {
            showAllianceMenu();
        }
    }
}
function setAlliancePlayers(data) {
    alliancePlayers = data;
    if (allianceMenu.style.display == "block") {
        showAllianceMenu();
    }
}
function deleteAlliance(sid) {
    for (var allianceIndex = alliances.length - 1; allianceIndex >= 0; allianceIndex--) {
        if (alliances[allianceIndex].sid == sid) {
            alliances.splice(allianceIndex, 1);
        }
    }
    if (allianceMenu.style.display == "block") {
        showAllianceMenu();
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
        } else if (alliances.length) {
            for (i = 0; i < alliances.length; ++i) {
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
        UTILS.removeAllChildren(allianceManager);
        if (player.team) {
            UTILS.generateElement({
                class: "allianceButtonM",
                style: "width: 360px",
                text: player.isOwner ? "Delete Tribe" : "Leave Tribe",
                onclick: function () {
                    leaveAlliance();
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
    io.send("11", allianceNotifications[0].sid, join);
    allianceNotifications.splice(0, 1);
    updateNotifications();
}
function kickFromClan(sid) {
    io.send("12", sid);
}
function sendJoin(index) {
    io.send("10", alliances[index].sid);
}
function createAlliance() {
    io.send("8", document.getElementById("allianceInput").value);
}
function leaveAlliance() {
    allianceNotifications = [];
    updateNotifications();
    io.send("9");
}

var tmpPing;
var mapPings = [];
function pingMap(x, y) {
    for (var pingIndex = 0; pingIndex < mapPings.length; ++pingIndex) {
        if (!mapPings[pingIndex].active) {
            tmpPing = mapPings[pingIndex];
            break;
        }
    }
    if (!tmpPing) {
        tmpPing = new function () {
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
        }();
        mapPings.push(tmpPing);
    }
    tmpPing.init(x, y);
}
function updateMinimap(data) {
    minimapData = data;
}
var currentStoreIndex = 0;
function updateStoreItems(type, id, index) {
    if (index) {
        if (type) {
            player.tailIndex = id;
        } else {
            player.tails[id] = 1;
        }
    } else if (type) {
        player.skinIndex = id;
    } else {
        player.skins[id] = 1;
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
                        parent: storeHolder,
                    });
                    UTILS.hookTouchEvents(tmp, true);
                    UTILS.generateElement({
                        tag: "img",
                        class: "hatPreview",
                        src: "./img/" + (index ? "accessories/access_" : "hats/hat_") + tmpArray[i].id + (tmpArray[i].topSprite ? "_p" : "") + ".png",
                        parent: tmp,
                    });
                    UTILS.generateElement({
                        tag: "span",
                        text: tmpArray[i].name,
                        parent: tmp,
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
                            parent: tmp,
                        });
                        UTILS.generateElement({
                            tag: "span",
                            class: "itemPrice",
                            text: tmpArray[i].price,
                            parent: tmp,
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
                            parent: tmp,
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
                            parent: tmp,
                        });
                    }
                }
                )(i);
            }
        }
    }
}
function storeEquip(id, index) {
    io.send("13c", 0, id, index);
}
function storeBuy(id, index) {
    io.send("13c", 1, id, index);
}
function hideAllWindows() {
    storeMenu.style.display = "none";
    allianceMenu.style.display = "none";
    closeChat();
}

function updateItems(data, wpn) {
    if (data) {
        if (wpn) {
            player.weapons = data;
        } else {
            player.items = data;
        }
    }
    for (let i = 0; i < items.list.length; i++) {
        let tmpI = items.weapons.length + i;
        document.getElementById("actionBarItem" + tmpI).style.display = player.items.indexOf(items.list[i].id) >= 0 ? "inline-block" : "none";
    }
    for (let i = 0; i < items.weapons.length; i++) {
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

function updateSkinColorPicker() {
    var tmpHTML = "";
    for (var colorIndex = 0; colorIndex < config.skinColors.length; ++colorIndex) {
        tmpHTML += colorIndex == skinColor ? "<div class='skinColorItem activeSkin' style='background-color:" + config.skinColors[colorIndex] + "' onclick='selectSkinColor(" + colorIndex + ")'></div>" : "<div class='skinColorItem' style='background-color:" + config.skinColors[colorIndex] + "' onclick='selectSkinColor(" + colorIndex + ")'></div>";
    }
    skinColorHolder.innerHTML = tmpHTML;
}

var chatBox = document.getElementById("chatBox");
var chatHolder = document.getElementById("chatHolder");
function toggleChat() {
    if (usingTouch) {
        setTimeout(function () {
            var chatMessage = prompt("chat message");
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
    io.send("ch", message.slice(0, 30));
}
function closeChat() {
    chatBox.value = "";
    chatHolder.style.display = "none";
}

var usingTouch;
var lastDir;
var profanityList = ["cunt", "whore", "fuck", "shit", "faggot", "nigger", "nigga", "dick", "vagina", "minge", "cock", "rape", "cum", "sex", "tits", "penis", "clit", "pussy", "meatcurtain", "jizz", "prune", "douche", "wanker", "damn", "bitch", "dick", "fag", "bastard"];
function receiveChat(sid, message) {
    var tmpPlayer = findPlayerBySID(sid);
    if (tmpPlayer) {
        tmpPlayer.chatMessage = function (chatText) {
            var text;
            for (var i = 0; i < profanityList.length; ++i) {
                if (chatText.indexOf(profanityList[i]) > -1) {
                    text = "";
                    for (var e = 0; e < profanityList[i].length; ++e) {
                        text += text.length ? "o" : "M";
                    }
                    var profanityRegex = new RegExp(profanityList[i], "g");
                    chatText = chatText.replace(profanityRegex, text);
                }
            }
            return chatText;
        }(message);
        tmpPlayer.chatCountdown = config.chatCountdown;
    }
}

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

function setUsingTouch(using) {
    if (usingTouch = using) {
        guideCard.classList.add("touch");
    } else {
        guideCard.classList.remove("touch");
    }
}

function touchEnd(ev) {
    ev.preventDefault();
    ev.stopPropagation();
    setUsingTouch(true);
    for (var touchIndex = 0; touchIndex < ev.changedTouches.length; touchIndex++) {
        var touch = ev.changedTouches[touchIndex];
        if (touch.identifier == controllingTouch.id) {
            controllingTouch.id = -1;
            sendMoveDir();
        } else if (touch.identifier == attackingTouch.id) {
            attackingTouch.id = -1;
            if (player.buildIndex >= 0) {
                attackState = 1;
                sendAtckState();
            }
            attackState = 0;
            sendAtckState();
        }
    }
}

function getAttackDir() {
    if (player) {
        if (attackingTouch.id != -1) {
            lastDir = Math.atan2(attackingTouch.currentY - attackingTouch.startY, attackingTouch.currentX - attackingTouch.startX);
        } else if (!player.lockDir && !usingTouch) {
            lastDir = Math.atan2(mouseY - screenHeight / 2, mouseX - screenWidth / 2);
        }
        return UTILS.fixTo(lastDir || 0, 2);
    } else {
        return 0;
    }
}

window.addEventListener("resize", UTILS.checkTrusted(resize));
resize();
setUsingTouch(false);
window.setUsingTouch = setUsingTouch;
gameCanvas.addEventListener("touchmove", UTILS.checkTrusted(function (ev) {
    ev.preventDefault();
    ev.stopPropagation();
    setUsingTouch(true);
    for (var touchIndex = 0; touchIndex < ev.changedTouches.length; touchIndex++) {
        var touch = ev.changedTouches[touchIndex];
        if (touch.identifier == controllingTouch.id) {
            controllingTouch.currentX = touch.pageX;
            controllingTouch.currentY = touch.pageY;
            sendMoveDir();
        } else if (touch.identifier == attackingTouch.id) {
            attackingTouch.currentX = touch.pageX;
            attackingTouch.currentY = touch.pageY;
            attackState = 1;
        }
    }
}), false);
gameCanvas.addEventListener("touchstart", UTILS.checkTrusted(function (ev) {
    if (!inGame) {
        ev.preventDefault();
        return false;
    }
    ev.preventDefault();
    ev.stopPropagation();
    setUsingTouch(true);
    for (var touchIndex = 0; touchIndex < ev.changedTouches.length; touchIndex++) {
        var touch = ev.changedTouches[touchIndex];
        if (touch.pageX < document.body.scrollWidth / 2 && controllingTouch.id == -1) {
            controllingTouch.id = touch.identifier;
            controllingTouch.startX = controllingTouch.currentX = touch.pageX;
            controllingTouch.startY = controllingTouch.currentY = touch.pageY;
            sendMoveDir();
        } else if (touch.pageX > document.body.scrollWidth / 2 && attackingTouch.id == -1) {
            attackingTouch.id = touch.identifier;
            attackingTouch.startX = attackingTouch.currentX = touch.pageX;
            attackingTouch.startY = attackingTouch.currentY = touch.pageY;
            if (player.buildIndex < 0) {
                attackState = 1;
                sendAtckState();
            }
        }
    }
}), false);
gameCanvas.addEventListener("touchend", UTILS.checkTrusted(touchEnd), false);
gameCanvas.addEventListener("touchcancel", UTILS.checkTrusted(touchEnd), false);
gameCanvas.addEventListener("touchleave", UTILS.checkTrusted(touchEnd), false);
gameCanvas.addEventListener("mousemove", function (event) {
    event.preventDefault();
    event.stopPropagation();
    setUsingTouch(false);
    mouseX = event.clientX;
    mouseY = event.clientY;
}, false);
gameCanvas.addEventListener("mousedown", function (event) {
    setUsingTouch(false);
    if (attackState != 1) {
        attackState = 1;
        sendAtckState();
    }
}, false);
gameCanvas.addEventListener("mouseup", function (event) {
    setUsingTouch(false);
    if (attackState != 0) {
        attackState = 0;
        sendAtckState();
    }
}, false);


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
    io.send("rmd");
}
function keysActive() {
    return allianceMenu.style.display != "block" && chatHolder.style.display != "block";
}
function sendAtckState() {
    if (player && player.alive) {
        io.send("c", attackState, player.buildIndex >= 0 ? getAttackDir() : null);
    }
}

window.addEventListener("keydown", UTILS.checkTrusted(function (event) {
    var keyNum = event.which || event.keyCode || 0;
    if (keyNum == 27) {
        hideAllWindows();
    } else if (player && player.alive && keysActive()) {
        if (!keys[keyNum]) {
            keys[keyNum] = 1;
            if (keyNum == 69) {
                io.send("7", 1);
            } else if (keyNum == 67) {
                mapMarker = mapMarker || {};
                mapMarker.x = player.x;
                mapMarker.y = player.y;
            } else if (keyNum == 88) {
                player.lockDir = player.lockDir ? 0 : 1;
                io.send("7", 0);
            } else if (player.weapons[keyNum - 49] != null) {
                selectBuild(player.weapons[keyNum - 49], true);
            } else if (player.items[keyNum - 49 - player.weapons.length] != null) {
                selectBuild(player.items[keyNum - 49 - player.weapons.length]);
            } else if (keyNum == 81) {
                selectBuild(player.items[0]);
            } else if (keyNum == 82) {
                sendAutoGather();
            } else if (moveKeys[keyNum]) {
                sendMoveDir();
            } else if (keyNum == 32) {
                attackState = 1;
                sendAtckState();
            }
        }
    }
}));
window.addEventListener("keyup", UTILS.checkTrusted(function (event) {
    if (player && player.alive) {
        var keyNum = event.which || event.keyCode || 0;
        if (keyNum == 13) {
            toggleChat();
        } else if (keysActive() && keys[keyNum]) {
            keys[keyNum] = 0;
            if (moveKeys[keyNum]) {
                sendMoveDir();
            } else if (keyNum == 32) {
                attackState = 0;
                sendAtckState();
            }
        }
    }
}));
var lastMoveDir = undefined;
function sendMoveDir() {
    var newMoveDir = function () {
        var moveX = 0;
        var moveY = 0;
        if (controllingTouch.id != -1) {
            moveX += controllingTouch.currentX - controllingTouch.startX;
            moveY += controllingTouch.currentY - controllingTouch.startY;
        } else {
            for (var keyCode in moveKeys) {
                var keyDirection = moveKeys[keyCode];
                moveX += !!keys[keyCode] * keyDirection[0];
                moveY += !!keys[keyCode] * keyDirection[1];
            }
        }
        if (moveX == 0 && moveY == 0) {
            return undefined;
        } else {
            return UTILS.fixTo(Math.atan2(moveY, moveX), 2);
        }
    }();
    if (lastMoveDir == null || newMoveDir == null || Math.abs(newMoveDir - lastMoveDir) > 0.3) {
        io.send("33", newMoveDir);
        lastMoveDir = newMoveDir;
    }
}

function sendAutoGather() {
    io.send("14", 1);
}
function selectBuild(index, isPlace) {
    io.send("5", index, isPlace);
}

function enterGame() {
    saveVal("moo_name", nameInput.value);
    if (!inGame && io.connected) {
        inGame = true;
        Sound.stop("menu");
        showLoadingText("Loading...");
        io.send("sp", {
            name: nameInput.value,
            moofoll: moofoll,
            skin: skinColor
        });
    }
    var cookieElement = document.getElementById("ot-sdk-btn-floating");
    if (cookieElement) {
        cookieElement.style.display = "none";
    }
}

var firstSetup = true;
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
}
function showText(x, y, value, type) {
    textManager.showText(x, y, 50, 0.18, 500, Math.abs(value), value >= 0 ? "#fff" : "#8ecc51");
}

var deathTextScale = 99999;
function killPlayer() {
    inGame = false;
    var cookieElement = document.getElementById("ot-sdk-btn-floating");
    if (cookieElement) {
        cookieElement.style.display = "block";
    }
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
    updateServerList();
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
    foodDisplay.innerText = player.food;
    woodDisplay.innerText = player.wood;
    stoneDisplay.innerText = player.stone;
    killCounter.innerText = player.kills;
}
var iconSprites = {};
var icons = ["crown", "skull"];
var tmpList = [];
function updateUpgrades(points, age) {
    player.upgradePoints = points;
    player.upgrAge = age;
    if (points > 0) {
        tmpList.length = 0;
        UTILS.removeAllChildren(upgradeHolder);
        for (var i = 0; i < items.weapons.length; ++i) {
            if (items.weapons[i].age == age && (items.weapons[i].pre == null || player.weapons.indexOf(items.weapons[i].pre) >= 0)) {
                UTILS.generateElement({
                    id: "upgradeItem" + i,
                    class: "actionBarItem",
                    onmouseout: function () {
                        showItemInfo();
                    },
                    parent: upgradeHolder
                }).style.backgroundImage = document.getElementById("actionBarItem" + i).style.backgroundImage;
                tmpList.push(i);
            }
        }
        for (i = 0; i < items.list.length; ++i) {
            if (items.list[i].age == age && (items.list[i].pre == null || player.items.indexOf(items.list[i].pre) >= 0)) {
                var tmpI = items.weapons.length + i;
                UTILS.generateElement({
                    id: "upgradeItem" + tmpI,
                    class: "actionBarItem",
                    onmouseout: function () {
                        showItemInfo();
                    },
                    parent: upgradeHolder
                }).style.backgroundImage = document.getElementById("actionBarItem" + tmpI).style.backgroundImage;
                tmpList.push(tmpI);
            }
        }
        for (i = 0; i < tmpList.length; i++) {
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
                    io.send("6", i);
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
    if (xp != null) {
        player.XP = xp;
    }
    if (mxp != null) {
        player.maxXP = mxp;
    }
    if (age != null) {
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

let lessDir = null;
function renderControl(startX, startY, currentX, currentY) {
    mainContext.save();
    mainContext.setTransform(1, 0, 0, 1, 0, 0);
    mainContext.scale(pixelDensity, pixelDensity);
    var controlRadius = 50;
    mainContext.beginPath();
    mainContext.arc(startX, startY, controlRadius, 0, Math.PI * 2, false);
    mainContext.closePath();
    mainContext.fillStyle = "rgba(255, 255, 255, 0.3)";
    mainContext.fill();
    controlRadius = 50;
    var offsetX = currentX - startX;
    var offsetY = currentY - startY;
    var mag = Math.sqrt(Math.pow(offsetX, 2) + Math.pow(offsetY, 2));
    var divisor = mag > controlRadius ? mag / controlRadius : 1;
    offsetX /= divisor;
    offsetY /= divisor;
    mainContext.beginPath();
    mainContext.arc(startX + offsetX, startY + offsetY, controlRadius * 0.5, 0, Math.PI * 2, false);
    mainContext.closePath();
    mainContext.fillStyle = "white";
    mainContext.fill();
    mainContext.restore();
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
    for (var i = 0; i < gameObjects.length; ++i) {
        if ((tmpObj = gameObjects[i]).active) {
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
                    mainContext.drawImage(tmpSprite, -tmpSprite.width / 2, -tmpSprite.height / 2);
                    if (tmpObj.blocker) {
                        mainContext.strokeStyle = "#db6e6e";
                        mainContext.globalAlpha = 0.3;
                        mainContext.lineWidth = 6;
                        renderCircle(0, 0, tmpObj.blocker, mainContext, false, true);
                    }
                    mainContext.restore();
                } else {
                    tmpSprite = getResSprite(tmpObj);
                    mainContext.drawImage(tmpSprite, tmpX - tmpSprite.width / 2, tmpY - tmpSprite.height / 2);
                }
            }
        }
    }
}

function gatherAnimation(sid, didHit, index) {
    if (tmpObj = findPlayerBySID(sid)) {
        tmpObj.startAnim(didHit, index);
    }
}
function renderPlayers(xOffset, yOffset, zIndex) {
    mainContext.globalAlpha = 1;
    for (var i = 0; i < players.length; ++i) {
        if ((tmpObj = players[i]).zIndex == zIndex) {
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
    (ctxt = ctxt || mainContext).lineWidth = 5.5;
    ctxt.lineJoin = "miter";
    var handAngle = Math.PI / 4 * (items.weapons[obj.weaponIndex].armS || 1);
    var oHandAngle = obj.buildIndex < 0 && items.weapons[obj.weaponIndex].hndS || 1;
    var oHandDist = obj.buildIndex < 0 && items.weapons[obj.weaponIndex].hndD || 1;
    if (obj.tailIndex > 0) {
        (function (index, ctxt, owner) {
            if (!(tmpSkin = accessSprites[index])) {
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
                ctxt.drawImage(tmpSkin, -tmpObj.scale / 2, -tmpObj.scale / 2, tmpObj.scale, tmpObj.scale);
                ctxt.restore();
            }
        })(obj.tailIndex, ctxt, obj);
    }
    if (obj.buildIndex < 0 && !items.weapons[obj.weaponIndex].aboveHand) {
        renderTool(items.weapons[obj.weaponIndex], config.weaponVariants[obj.weaponVariant].src, obj.scale, 0, ctxt);
        if (items.weapons[obj.weaponIndex].projectile != null && !items.weapons[obj.weaponIndex].hideProjectile) {
            renderProjectile(obj.scale, 0, items.projectiles[items.weapons[obj.weaponIndex].projectile], mainContext);
        }
    }
    ctxt.fillStyle = config.skinColors[obj.skinColor];
    renderCircle(obj.scale * Math.cos(handAngle), obj.scale * Math.sin(handAngle), 14);
    renderCircle(obj.scale * oHandDist * Math.cos(-handAngle * oHandAngle), obj.scale * oHandDist * Math.sin(-handAngle * oHandAngle), 14);
    if (obj.buildIndex < 0 && items.weapons[obj.weaponIndex].aboveHand) {
        renderTool(items.weapons[obj.weaponIndex], config.weaponVariants[obj.weaponVariant].src, obj.scale, 0, ctxt);
        if (items.weapons[obj.weaponIndex].projectile != null && !items.weapons[obj.weaponIndex].hideProjectile) {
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
        (function renderSkin(index, ctxt, parentSkin, owner) {
            if (!(tmpSkin = skinSprites[index])) {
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
        })(obj.skinIndex, ctxt, null, obj);
    }
}

var tmpSkin;
var skinSprites = {};
var skinPointers = {};
var accessSprites = {};
var accessPointers = {};
var toolSprites = {};
function renderTool(obj, variant, x, y, ctxt) {
    var tmpSrc = obj.src + (variant || "");
    var tmpSprite = toolSprites[tmpSrc];
    if (!tmpSprite) {
        (tmpSprite = new Image()).onload = function () {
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
        tmpCanvas.width = tmpCanvas.height = obj.scale * 2.1 + 5.5;
        var tmpContext = tmpCanvas.getContext("2d");
        tmpContext.translate(tmpCanvas.width / 2, tmpCanvas.height / 2);
        tmpContext.rotate(UTILS.randFloat(0, Math.PI));
        tmpContext.strokeStyle = outlineColor;
        tmpContext.lineWidth = 5.5;
        if (obj.type == 0) {
            var tmpScale;
            for (var i = 0; i < 2; ++i) {
                renderStar(tmpContext, 7, tmpScale = tmpObj.scale * (i ? 0.5 : 1), tmpScale * 0.7);
                tmpContext.fillStyle = biomeID ? i ? "#fff" : "#e3f1f4" : i ? "#b4db62" : "#9ebf57";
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
                var tmpRange;
                (function (ctxt, spikes, outer, inner) {
                    var tmpOuter;
                    var rot = Math.PI / 2 * 3;
                    var step = Math.PI / 6;
                    ctxt.beginPath();
                    ctxt.moveTo(0, -inner);
                    for (var i = 0; i < 6; i++) {
                        tmpOuter = UTILS.randInt(outer + 0.9, outer * 1.2);
                        ctxt.quadraticCurveTo(Math.cos(rot + step) * tmpOuter, Math.sin(rot + step) * tmpOuter, Math.cos(rot + step * 2) * inner, Math.sin(rot + step * 2) * inner);
                        rot += step * 2;
                    }
                    ctxt.lineTo(0, -inner);
                    ctxt.closePath();
                })(tmpContext, 0, tmpObj.scale, tmpObj.scale * 0.7);
                tmpContext.fillStyle = biomeID ? "#e3f1f4" : "#89a54c";
                tmpContext.fill();
                tmpContext.stroke();
                tmpContext.fillStyle = biomeID ? "#6a64af" : "#c15555";
                var rotVal = mathPI2 / 4;
                for (i = 0; i < 4; ++i) {
                    renderCircle((tmpRange = UTILS.randInt(tmpObj.scale / 3.5, tmpObj.scale / 2.3)) * Math.cos(rotVal * i), tmpRange * Math.sin(rotVal * i), UTILS.randInt(10, 12), tmpContext);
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
var itemSprites = [];
function getItemSprite(obj, asIcon) {
    var tmpSprite = itemSprites[obj.id];
    if (!tmpSprite || asIcon) {
        var tmpCanvas = document.createElement("canvas");
        tmpCanvas.width = tmpCanvas.height = obj.scale * 2.5 + 5.5 + (items.list[obj.id].spritePadding || 0);
        var tmpContext = tmpCanvas.getContext("2d");
        tmpContext.translate(tmpCanvas.width / 2, tmpCanvas.height / 2);
        tmpContext.rotate(asIcon ? 0 : Math.PI / 2);
        tmpContext.strokeStyle = outlineColor;
        tmpContext.lineWidth = (asIcon ? tmpCanvas.width / 81 : 1) * 5.5;
        if (obj.name == "apple") {
            tmpContext.fillStyle = "#c15555";
            renderCircle(0, 0, obj.scale, tmpContext);
            tmpContext.fillStyle = "#89a54c";
            var leafDir = -Math.PI / 2;
            (function (x, y, l, r, ctxt) {
                var endX = x + Math.cos(r) * 25;
                var endY = y + Math.sin(r) * 25;
                ctxt.moveTo(x, y);
                ctxt.beginPath();
                ctxt.quadraticCurveTo((x + endX) / 2 + Math.cos(r + Math.PI / 2) * 10, (y + endY) / 2 + Math.sin(r + Math.PI / 2) * 10, endX, endY);
                ctxt.quadraticCurveTo((x + endX) / 2 - Math.cos(r + Math.PI / 2) * 10, (y + endY) / 2 - Math.sin(r + Math.PI / 2) * 10, x, y);
                ctxt.closePath();
                ctxt.fill();
                ctxt.stroke();
            })(obj.scale * Math.cos(leafDir), obj.scale * Math.sin(leafDir), 0, leafDir + Math.PI / 2, tmpContext);
        } else if (obj.name == "cookie") {
            tmpContext.fillStyle = "#cca861";
            renderCircle(0, 0, obj.scale, tmpContext);
            tmpContext.fillStyle = "#937c4b";
            var rotVal = mathPI2 / (chips = 4);
            for (var i = 0; i < chips; ++i) {
                renderCircle((tmpRange = UTILS.randInt(obj.scale / 2.5, obj.scale / 1.7)) * Math.cos(rotVal * i), tmpRange * Math.sin(rotVal * i), UTILS.randInt(4, 5), tmpContext, true);
            }
        } else if (obj.name == "cheese") {
            var chips;
            var tmpRange;
            tmpContext.fillStyle = "#f4f3ac";
            renderCircle(0, 0, obj.scale, tmpContext);
            tmpContext.fillStyle = "#c3c28b";
            rotVal = mathPI2 / (chips = 4);
            i = 0;
            for (; i < chips; ++i) {
                renderCircle((tmpRange = UTILS.randInt(obj.scale / 2.5, obj.scale / 1.7)) * Math.cos(rotVal * i), tmpRange * Math.sin(rotVal * i), UTILS.randInt(4, 5), tmpContext, true);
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
            for (i = 0; i < 2; ++i) {
                renderStar(tmpContext, 7, tmpScale = obj.scale * (i ? 0.5 : 1), tmpScale * 0.7);
                tmpContext.fillStyle = i ? "#b4db62" : "#9ebf57";
                tmpContext.fill();
                if (!i) {
                    tmpContext.stroke();
                }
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
            (function (s, ctx) {
                ctx = ctx || mainContext;
                var h = s * (Math.sqrt(3) / 2);
                ctx.beginPath();
                ctx.moveTo(0, -h / 2);
                ctx.lineTo(-s / 2, h / 2);
                ctx.lineTo(s / 2, h / 2);
                ctx.lineTo(0, -h / 2);
                ctx.fill();
                ctx.closePath();
            })(obj.scale * 1, tmpContext);
        } else if (obj.name == "turret") {
            tmpContext.fillStyle = "#a5974c";
            renderCircle(0, 0, obj.scale, tmpContext);
            tmpContext.fill();
            tmpContext.stroke();
            tmpContext.fillStyle = "#939393";
            renderRect(0, -25, obj.scale * 0.9, 50, tmpContext);
            renderCircle(0, 0, obj.scale * 0.6, tmpContext);
            tmpContext.fill();
            tmpContext.stroke();
        } else if (obj.name == "platform") {
            tmpContext.fillStyle = "#cebd5f";
            var tmpS = obj.scale * 2;
            var tmpW = tmpS / 4;
            var tmpX = -obj.scale / 2;
            for (i = 0; i < 4; ++i) {
                renderRect(tmpX - tmpW / 2, 0, tmpW, obj.scale * 2, tmpContext);
                tmpContext.fill();
                tmpContext.stroke();
                tmpX += tmpS / 4;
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
function renderCircle(x, y, scale, tmpContext, dontStroke, dontFill) {
    (tmpContext = tmpContext || mainContext).beginPath();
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
function loadGameObject(data) {
    for (var i = 0; i < data.length;) {
        objectManager.add(data[i], data[i + 1], data[i + 2], data[i + 3], data[i + 4], data[i + 5], items.list[data[i + 6]], true, data[i + 7] >= 0 ? {
            sid: data[i + 7]
        } : null);
        i += 8;
    }
}
function wiggleGameObject(dir, sid) {
    if (tmpObj = findObjectBySid(sid)) {
        tmpObj.xWiggle += config.gatherWiggle * Math.cos(dir);
        tmpObj.yWiggle += config.gatherWiggle * Math.sin(dir);
    }
}
function shootTurret(sid, dir) {
    if (tmpObj = findObjectBySid(sid)) {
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
    if (tmpObj = findAIBySID(sid)) {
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
        for (i = 0; i < data.length;) {
            if (tmpObj = findAIBySID(data[i])) {
                tmpObj.index = data[i + 1];
                tmpObj.t1 = tmpObj.t2 === undefined ? tmpTime : tmpObj.t2;
                tmpObj.t2 = tmpTime;
                tmpObj.x1 = tmpObj.x;
                tmpObj.y1 = tmpObj.y;
                tmpObj.x2 = data[i + 2];
                tmpObj.y2 = data[i + 3];
                tmpObj.d1 = tmpObj.d2 === undefined ? data[i + 4] : tmpObj.d2;
                tmpObj.d2 = data[i + 4];
                tmpObj.health = data[i + 5];
                tmpObj.dt = 0;
                tmpObj.visible = true;
            } else {
                (tmpObj = aiManager.spawn(data[i + 2], data[i + 3], data[i + 4], data[i + 1])).x2 = tmpObj.x;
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
    var tmpPlayer = function (id) {
        for (var i = 0; i < players.length; ++i) {
            if (players[i].id == id) {
                return players[i];
            }
        }
        return null;
    }(data[0]);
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
        camX = (player = tmpPlayer).x;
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
    if (tmpObj = findPlayerBySID(sid)) {
        tmpObj.health = value;
    }
}
function updatePlayers(data) {
    var tmpTime = Date.now();
    for (var i = 0; i < players.length; ++i) {
        players[i].forcePos = !players[i].visible;
        players[i].visible = false;
    }
    for (i = 0; i < data.length;) {
        if (tmpObj = findPlayerBySID(data[i])) {
            tmpObj.t1 = tmpObj.t2 === undefined ? tmpTime : tmpObj.t2;
            tmpObj.t2 = tmpTime;
            tmpObj.x1 = tmpObj.x;
            tmpObj.y1 = tmpObj.y;
            tmpObj.x2 = data[i + 1];
            tmpObj.y2 = data[i + 2];
            tmpObj.d1 = tmpObj.d2 === undefined ? data[i + 3] : tmpObj.d2;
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
function pingSocket() {
    lastPing = Date.now();
    io.send("pp");
}
function serverShutdownNotice(countdown) {
    if (!(countdown < 0)) {
        var minutes = Math.floor(countdown / 60);
        var seconds = countdown % 60;
        seconds = ("0" + seconds).slice(-2);
        shutdownDisplay.innerText = "Server restarting in " + minutes + ":" + seconds;
        shutdownDisplay.hidden = false;
    }
}
function openLink(link) {
    window.open(link, "_blank");
}
window.requestAnimFrame = window.requestAnimationFrame || window.webkitRequestAnimationFrame || window.mozRequestAnimationFrame || function (callback) {
    window.setTimeout(callback, 1000 / 60);
};
(function () {
    var tmpMid = config.mapScale / 2;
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
})();
(function updateGame() {
    now = Date.now();
    delta = now - lastUpdate;
    lastUpdate = now;
    (function () {
        if (player && (!lastSent || now - lastSent >= 1000 / config.clientSendRate)) {
            lastSent = now;
            const atckDir = getAttackDir();
            if (lessDir !== atckDir) {
                lessDir = atckDir;
                io.send("2", atckDir);
            }
        }
        if (deathTextScale < 120) {
            deathTextScale += delta * 0.1;
            diedText.style.fontSize = Math.min(Math.round(deathTextScale), 120) + "px";
        }
        if (player) {
            var tmpDist = UTILS.getDistance(camX, camY, player.x, player.y);
            var tmpDir = UTILS.getDirection(player.x, player.y, camX, camY);
            var camSpd = Math.min(tmpDist * 0.01 * delta, tmpDist);
            if (tmpDist > 0.05) {
                camX += camSpd * Math.cos(tmpDir);
                camY += camSpd * Math.sin(tmpDir);
            } else {
                camX = player.x;
                camY = player.y;
            }
        } else {
            camX = config.mapScale / 2;
            camY = config.mapScale / 2;
        }
        var lastTime = now - 1000 / config.serverUpdateRate;
        for (var i = 0; i < players.length + ais.length; ++i) {
            if ((tmpObj = players[i] || ais[i - players.length]) && tmpObj.visible) {
                if (tmpObj.forcePos) {
                    tmpObj.x = tmpObj.x2;
                    tmpObj.y = tmpObj.y2;
                    tmpObj.dir = tmpObj.d2;
                } else {
                    var total = tmpObj.t2 - tmpObj.t1;
                    var ratio = (lastTime - tmpObj.t1) / total;
                    tmpObj.dt += delta;
                    var tmpRate = Math.min(1.7, tmpObj.dt / 170);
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
            if ((waterMult += waterPlus * config.waveSpeed * delta) >= config.waveMax) {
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
        mainContext.lineWidth = 5.5;
        renderProjectiles(0, xOffset, yOffset);
        renderPlayers(xOffset, yOffset, 0);
        mainContext.globalAlpha = 1;
        i = 0;
        for (; i < ais.length; ++i) {
            if ((tmpObj = ais[i]).active && tmpObj.visible) {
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
        i = 0;
        for (; i < players.length + ais.length; ++i) {
            if ((tmpObj = players[i] || ais[i - players.length]).visible && (tmpObj.skinIndex != 10 || tmpObj == player || tmpObj.team && tmpObj.team == player.team)) {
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
                    if (tmpObj.isLeader && iconSprites.crown.isLoaded) {
                        var tmpS = config.crownIconScale;
                        tmpX = tmpObj.x - xOffset - tmpS / 2 - mainContext.measureText(tmpText).width / 2 - config.crownPad;
                        mainContext.drawImage(iconSprites.crown, tmpX, tmpObj.y - yOffset - tmpObj.scale - config.nameY - tmpS / 2 - 5, tmpS, tmpS);
                    }
                    if (tmpObj.iconIndex == 1 && iconSprites.skull.isLoaded) {
                        tmpS = config.crownIconScale;
                        tmpX = tmpObj.x - xOffset - tmpS / 2 + mainContext.measureText(tmpText).width / 2 + config.crownPad;
                        mainContext.drawImage(iconSprites.skull, tmpX, tmpObj.y - yOffset - tmpObj.scale - config.nameY - tmpS / 2 - 5, tmpS, tmpS);
                    }
                }
                if (tmpObj.health > 0) {
                    config.healthBarWidth;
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
        i = 0;
        for (; i < players.length; ++i) {
            if ((tmpObj = players[i]).visible && tmpObj.chatCountdown > 0) {
                tmpObj.chatCountdown -= delta;
                if (tmpObj.chatCountdown <= 0) {
                    tmpObj.chatCountdown = 0;
                }
                mainContext.font = "32px Hammersmith One";
                var tmpSize = mainContext.measureText(tmpObj.chatMessage);
                mainContext.textBaseline = "middle";
                mainContext.textAlign = "center";
                tmpX = tmpObj.x - xOffset;
                tmpY = tmpObj.y - tmpObj.scale - yOffset - 90;
                var tmpW = tmpSize.width + 17;
                mainContext.fillStyle = "rgba(0,0,0,0.2)";
                mainContext.roundRect(tmpX - tmpW / 2, tmpY - 23.5, tmpW, 47, 6);
                mainContext.fill();
                mainContext.fillStyle = "#fff";
                mainContext.fillText(tmpObj.chatMessage, tmpX, tmpY);
            }
        }
        (function (delta) {
            if (player && player.alive) {
                mapContext.clearRect(0, 0, mapDisplay.width, mapDisplay.height);
                mapContext.strokeStyle = "#fff";
                mapContext.lineWidth = 4;
                for (var i = 0; i < mapPings.length; ++i) {
                    (tmpPing = mapPings[i]).update(mapContext, delta);
                }
                mapContext.globalAlpha = 1;
                mapContext.fillStyle = "#fff";
                renderCircle(player.x / config.mapScale * mapDisplay.width, player.y / config.mapScale * mapDisplay.height, 7, mapContext, true);
                mapContext.fillStyle = "rgba(255,255,255,0.35)";
                if (player.team && minimapData) {
                    for (i = 0; i < minimapData.length;) {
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
        })(delta);
        if (controllingTouch.id !== -1) {
            renderControl(controllingTouch.startX, controllingTouch.startY, controllingTouch.currentX, controllingTouch.currentY);
        }
        if (attackingTouch.id !== -1) {
            renderControl(attackingTouch.startX, attackingTouch.startY, attackingTouch.currentX, attackingTouch.currentY);
        }
    })();
    requestAnimFrame(updateGame);
})();
window.openLink = openLink;
window.aJoinReq = aJoinReq;
window.follmoo = function () {
    if (!moofoll) {
        moofoll = true;
        saveVal("moofoll", 1);
    }
};
window.kickFromClan = kickFromClan;
window.sendJoin = sendJoin;
window.leaveAlliance = leaveAlliance;
window.createAlliance = createAlliance;
window.storeBuy = storeBuy;
window.storeEquip = storeEquip;
window.showItemInfo = showItemInfo;
window.selectSkinColor = function (index) {
    skinColor = index;
    updateSkinColorPicker();
};
window.changeStoreIndex = function (index) {
    if (currentStoreIndex != index) {
        currentStoreIndex = index;
        generateStoreList();
    }
};
window.config = config;
