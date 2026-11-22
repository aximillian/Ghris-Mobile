const listeners = [];

// Dengarkan kabar.
export function onNotificationsChanged(listener) {
  listeners.push(listener);
  return () => {
    const index = listeners.indexOf(listener);
    if (index >= 0) {
      listeners.splice(index, 1);
    }
  };
}

// Kirim kabar.
export function emitNotificationsChanged() {
  for (const listener of listeners.slice()) {
    listener();
  }
}
