const useColor = !process.env.NO_COLOR;
const paint = code => text => useColor ? `\x1b[${code}m${text}\x1b[0m` : String(text);
const color = {
  bold: paint(1),
  dim: paint(90),
  red: paint(31),
  green: paint(32),
  yellow: paint(33),
  cyan: paint(36)
};
const levels = {
  debug: {
    rank: 0,
    tag: "DEBUG",
    paint: color.dim
  },
  info: {
    rank: 1,
    tag: " INFO",
    paint: color.cyan
  },
  ok: {
    rank: 1,
    tag: "  OK ",
    paint: color.green
  },
  warn: {
    rank: 2,
    tag: " WARN",
    paint: color.yellow
  },
  error: {
    rank: 3,
    tag: "ERROR",
    paint: color.red
  }
};
const minRank = levels[process.env.LOG_LEVEL]?.rank ?? levels.info.rank;
function print(level, scope, message) {
  const {
    rank,
    tag,
    paint
  } = levels[level];
  if (rank < minRank) {
    return;
  }
  const time = new Date().toISOString().slice(11, 19);
  const line = `${color.dim(time)} ${paint(tag)} ${color.dim(scope.padEnd(5))} ${message}`;
  (level === "error" ? console.error : console.log)(line);
}
const recent = new Map();
function throttled(level, scope, key, message, windowMs = 10000) {
  const now = Date.now();
  const entry = recent.get(key);
  if (entry && now - entry.time < windowMs) {
    entry.skipped++;
    return;
  }
  const suffix = entry?.skipped ? color.dim(` (+${entry.skipped} similar)`) : "";
  recent.set(key, {
    time: now,
    skipped: 0
  });
  print(level, scope, message + suffix);
}
const log = {
  debug: (scope, message) => print("debug", scope, message),
  info: (scope, message) => print("info", scope, message),
  ok: (scope, message) => print("ok", scope, message),
  warn: (scope, message) => print("warn", scope, message),
  error: (scope, message) => print("error", scope, message),
  limited: throttled
};
module.exports = {
  color,
  log
};