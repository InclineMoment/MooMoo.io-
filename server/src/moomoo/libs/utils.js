var mathABS = Math.abs;
const mathSQRT = Math.sqrt;
const mathATAN2 = Math.atan2;
const mathPI = Math.PI;
const randInt = function (min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};
const randFloat = function (min, max) {
    return Math.random() * (max - min + 1) + min;
};
const lerp = function (value1, value2, amount) {
    return value1 + (value2 - value1) * amount;
};
const decel = function (val, cel) {
    if (val > 0) {
        val = Math.max(0, val - cel);
    } else if (val < 0) {
        val = Math.min(0, val + cel);
    }
    return val;
};
const getDistance = function (x1, y1, x2, y2) {
    return mathSQRT((x2 -= x1) * x2 + (y2 -= y1) * y2);
};
const getDirection = function (x1, y1, x2, y2) {
    return mathATAN2(y1 - y2, x1 - x2);
};
const getAngleDist = function (a, b) {
    const p = mathABS(b - a) % (mathPI * 2);
    return p > mathPI ? mathPI * 2 - p : p;
};
const isNumber = function (n) {
    return typeof n == "number" && !isNaN(n) && isFinite(n);
};
const isString = function (s) {
    return s && typeof s == "string";
};
const kFormat = function (num) {
    return num > 999 ? (num / 1000).toFixed(1) + "k" : num;
};
const capitalizeFirst = function (string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
};
const fixTo = function (n, v) {
    return parseFloat(n.toFixed(v));
};
const sortByPoints = function (a, b) {
    return parseFloat(b.points) - parseFloat(a.points);
};
const lineInRect = function (recX, recY, recX2, recY2, x1, y1, x2, y2) {
    let minX = x1;
    let maxX = x2;
    if (x1 > x2) {
        minX = x2;
        maxX = x1;
    }
    if (maxX > recX2) {
        maxX = recX2;
    }
    if (minX < recX) {
        minX = recX;
    }
    if (minX > maxX) {
        return false;
    }
    let minY = y1;
    let maxY = y2;
    const dx = x2 - x1;
    if (Math.abs(dx) > 0.0000001) {
        const a = (y2 - y1) / dx;
        const b = y1 - a * x1;
        minY = a * minX + b;
        maxY = a * maxX + b;
    }
    if (minY > maxY) {
        const tmp = maxY;
        maxY = minY;
        minY = tmp;
    }
    if (maxY > recY2) {
        maxY = recY2;
    }
    if (minY < recY) {
        minY = recY;
    }
    return !(minY > maxY);
};
const containsPoint = function (element, x, y) {
    const bounds = element.getBoundingClientRect();
    const left = bounds.left + window.scrollX;
    const top = bounds.top + window.scrollY;
    const width = bounds.width;
    const height = bounds.height;
    const insideHorizontal = x > left && x < left + width;
    const insideVertical = y > top && y < top + height;
    return insideHorizontal && insideVertical;
};
const mousifyTouchEvent = function (event) {
    const touch = event.changedTouches[0];
    event.screenX = touch.screenX;
    event.screenY = touch.screenY;
    event.clientX = touch.clientX;
    event.clientY = touch.clientY;
    event.pageX = touch.pageX;
    event.pageY = touch.pageY;
};
const hookTouchEvents = function (element, skipPrevent) {
    const preventDefault = !skipPrevent;
    let isHovering = false;
    const passive = false;
    element.addEventListener("touchstart", checkTrusted(touchStart), passive);
    element.addEventListener("touchmove", checkTrusted(touchMove), passive);
    element.addEventListener("touchend", checkTrusted(touchEnd), passive);
    element.addEventListener("touchcancel", checkTrusted(touchEnd), passive);
    element.addEventListener("touchleave", checkTrusted(touchEnd), passive);

    function touchStart(e) {
        mousifyTouchEvent(e);
        window.setUsingTouch(true);
        if (preventDefault) {
            e.preventDefault();
            e.stopPropagation();
        }
        if (element.onmouseover) {
            element.onmouseover(e);
        }
        isHovering = true;
    }

    function touchMove(e) {
        mousifyTouchEvent(e);
        window.setUsingTouch(true);
        if (preventDefault) {
            e.preventDefault();
            e.stopPropagation();
        }
        if (containsPoint(element, e.pageX, e.pageY)) {
            if (!isHovering) {
                if (element.onmouseover) {
                    element.onmouseover(e);
                }
                isHovering = true;
            }
        } else if (isHovering) {
            if (element.onmouseout) {
                element.onmouseout(e);
            }
            isHovering = false;
        }
    }

    function touchEnd(e) {
        mousifyTouchEvent(e);
        window.setUsingTouch(true);
        if (preventDefault) {
            e.preventDefault();
            e.stopPropagation();
        }
        if (isHovering) {
            if (element.onclick) {
                element.onclick(e);
            }
            if (element.onmouseout) {
                element.onmouseout(e);
            }
            isHovering = false;
        }
    }
};
const removeAllChildren = function (element) {
    while (element.hasChildNodes()) {
        element.removeChild(element.lastChild);
    }
};
const generateElement = function (config) {
    const element = document.createElement(config.tag || "div");

    function bind(configValue, elementValue) {
        if (config[configValue]) {
            element[elementValue] = config[configValue];
        }
    }
    bind("text", "textContent");
    bind("html", "innerHTML");
    bind("class", "className");
    for (const key in config) {
        switch (key) {
            case "tag":
            case "text":
            case "html":
            case "class":
            case "style":
            case "hookTouch":
            case "parent":
            case "children":
                continue;
        }
        element[key] = config[key];
    }
    if (element.onclick) {
        element.onclick = checkTrusted(element.onclick);
    }
    if (element.onmouseover) {
        element.onmouseover = checkTrusted(element.onmouseover);
    }
    if (element.onmouseout) {
        element.onmouseout = checkTrusted(element.onmouseout);
    }
    if (config.style) {
        element.style.cssText = config.style;
    }
    if (config.hookTouch) {
        hookTouchEvents(element);
    }
    if (config.parent) {
        config.parent.appendChild(element);
    }
    if (config.children) {
        for (let i = 0; i < config.children.length; i++) {
            element.appendChild(config.children[i]);
        }
    }
    return element;
};
const eventIsTrusted = function (ev) {
    if (ev && typeof ev.isTrusted == "boolean") {
        return ev.isTrusted;
    } else {
        return true;
    }
};
const checkTrusted = function (callback) {
    return function (ev) {
        if (ev && ev instanceof Event && eventIsTrusted(ev)) {
            callback(ev);
        }
    };
};
const randomString = function (length) {
    let text = "";
    const possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    for (let i = 0; i < length; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
};
const countInArray = function (array, val) {
    let count = 0;
    for (let i = 0; i < array.length; i++) {
        if (array[i] === val) {
            count++;
        }
    }
    return count;
};

const utils = {
    randInt: randInt,
    randFloat: randFloat,
    lerp: lerp,
    decel: decel,
    getDistance: getDistance,
    getDirection: getDirection,
    getAngleDist: getAngleDist,
    isNumber: isNumber,
    isString: isString,
    kFormat: kFormat,
    capitalizeFirst: capitalizeFirst,
    fixTo: fixTo,
    sortByPoints: sortByPoints,
    lineInRect: lineInRect,
    containsPoint: containsPoint,
    mousifyTouchEvent: mousifyTouchEvent,
    hookTouchEvents: hookTouchEvents,
    removeAllChildren: removeAllChildren,
    generateElement: generateElement,
    eventIsTrusted: eventIsTrusted,
    checkTrusted: checkTrusted,
    randomString: randomString,
    countInArray: countInArray
};
export default utils;