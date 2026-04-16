class LockManager {
  constructor() {
    this.locks = {};
  }

  getEdgeKey(a, b) {
    return `${a}-${b}`;
  }

  isRouteAvailable(route) {
    for (let i = 0; i < route.length - 1; i++) {
      const edge = this.getEdgeKey(route[i], route[i + 1]);
      if (this.locks[edge]) {
        return false;
      }
    }
    return true;
  }

  lockRoute(route) {
    for (let i = 0; i < route.length - 1; i++) {
      const edge = this.getEdgeKey(route[i], route[i + 1]);
      this.locks[edge] = true;
    }
  }

  releaseLock(route) {
    for (let i = 0; i < route.length - 1; i++) {
      const edge = this.getEdgeKey(route[i], route[i + 1]);
      this.locks[edge] = false;
    }
  }
}

export default LockManager;