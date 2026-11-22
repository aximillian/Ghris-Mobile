const LogLevel = {
  DEBUG: "DEBUG",
  INFO: "INFO",
  WARN: "WARN",
  ERROR: "ERROR",
};

// Pencatat log dengan empat tingkat: debug, info, warn, error.
class LoggerService {
  constructor() {
    this.level = LogLevel.ERROR;
    if (__DEV__) {
      this.level = LogLevel.DEBUG;
    }
  }

  // Cek tingkat log ini perlu ditampilkan.
  shouldLog(level) {
    const levels = [
      LogLevel.DEBUG,
      LogLevel.INFO,
      LogLevel.WARN,
      LogLevel.ERROR,
    ];
    return levels.indexOf(level) >= levels.indexOf(this.level);
  }

  // Log detail untuk pengembang.
  debug(...args) {
    if (this.shouldLog(LogLevel.DEBUG)) {
      console.log("[DEBUG]", ...args);
    }
  }

  // Log kejadian biasa.
  info(...args) {
    if (this.shouldLog(LogLevel.INFO)) {
      console.log("[INFO]", ...args);
    }
  }

  // Log hal yang perlu diperhatikan.
  warn(...args) {
    if (this.shouldLog(LogLevel.WARN)) {
      console.warn("[WARN]", ...args);
    }
  }

  // Log kegagalan.
  error(...args) {
    if (this.shouldLog(LogLevel.ERROR)) {
      console.error("[ERROR]", ...args);
    }
  }
}

export const Logger = new LoggerService();
