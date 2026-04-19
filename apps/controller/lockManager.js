class LockManager {
  constructor() {
    this.locks = {}; // {"A-HUB": true }
  }

  getEdgeKey(a, b) {
    // return `${a}-${b}`;
    return [a, b].sort().join("-"); // fix bi-directional edge
  }

  isRouteAvailable(route) {
    for (let i = 0; i < route.length - 1; i++) {
      const edge = this.getEdgeKey(route[i], route[i + 1]);
      if (this.locks[edge]) {
        console.log(`Locked: ${edge}`);
        return false;
      }
    }
    return true;
  }

  lockRoute(route) {
    for (let i = 0; i < route.length - 1; i++) {
      const edge = this.getEdgeKey(route[i], route[i + 1]);
      this.locks[edge] = true;
      console.log(`Locking route: ${edge}`);
    }
  }

  releaseRoute(route) {
    for (let i = 0; i < route.length - 1; i++) {
      const edge = this.getEdgeKey(route[i], route[i + 1]);
      this.locks[edge] = false;
      console.log(`Release route: ${edge}`);
    }
  }

  snapshot() {
    return Array.from(this.locks);
  }
}

export default LockManager;