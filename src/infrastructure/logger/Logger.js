export let LogLevel = /*#__PURE__*/ (function (LogLevel) {
  LogLevel["DEBUG"] = "DEBUG";
  LogLevel["INFO"] = "INFO";
  LogLevel["WARN"] = "WARN";
  LogLevel["ERROR"] = "ERROR";
  return LogLevel;
})({});

class LoggerService {
  level = __DEV__ ? LogLevel.DEBUG : LogLevel.ERROR;

  setLevel(level) {
    this.level = level;
  }

  shouldLog(level) {
    const levels = [
      LogLevel.DEBUG,
      LogLevel.INFO,
      LogLevel.WARN,
      LogLevel.ERROR,
    ];
    return levels.indexOf(level) >= levels.indexOf(this.level);
  }

  debug(...args) {
    if (this.shouldLog(LogLevel.DEBUG)) {
      console.log("[DEBUG]", ...args);
    }
  }

  info(...args) {
    if (this.shouldLog(LogLevel.INFO)) {
      console.log("[INFO]", ...args);
    }
  }

  warn(...args) {
    if (this.shouldLog(LogLevel.WARN)) {
      console.warn("[WARN]", ...args);
    }
  }

  error(...args) {
    if (this.shouldLog(LogLevel.ERROR)) {
      console.error("[ERROR]", ...args);
    }
  }
}

export const Logger = new LoggerService();
