class TimeoutManager {
  constructor() {
    this.timers = new Map(); // id -> timeoutId
  }

  start(shipmentId, duration, onTimeout) {
    this.clear(shipmentId);

    const timeoutId = setTimeout(() => {
      console.warn(`Entering timeout: ${shipmentId}`);
      onTimeout();
    }, duration);

    this.timers.set(shipmentId, timeoutId);
  }

  clear(shipmentId) {
    if (this.timers.has(shipmentId)) {
      clearTimeout(this.timers.get(shipmentId));
      this.timers.delete(shipmentId);
    }
  }
}

export default TimeoutManager;