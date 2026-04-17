export const PRIORITY = {
  HIGH: 3,
  NORMAL: 2,
  LOW: 1,
};

export const STATES = {
  IDLE: "IDLE",
  ROUTING: "ROUTING",
  QUEUED: "QUEUED",
  SENDING: "SENDING",
  IN_TRANSIT: "IN_TRANSIT",
  ARRIVED: "ARRIVED",
  ERROR: "ERROR"
};

export const TRANSITIONS = {
  IDLE: ["ROUTING"],
  ROUTING: ["QUEUED", "ERROR"],
  QUEUED: ["SENDING"],
  SENDING: ["IN_TRANSIT", "ERROR"],
  IN_TRANSIT: ["ARRIVED", "ERROR"],
  ARRIVED: [],
  ERROR: []
};

export class Shipment {
  constructor(id, from, to, priority = PRIORITY.NORMAL, slaMs) {
    this.id = id;
    this.from = from;
    this.to = to;
    this.priority = priority;

    this.state = STATES.IDLE;
    this.route = [];
    this.currentNode = null;

    this.history = [];
    this.createdAt = Date.now();
    this.updatedAt = Date.now();

    this.retryCount = 0;
    this.maxRetries = 2;

    this.slaMs = slaMs;
    this.deadline = this.createdAt + slaMs;
  }

  transition(nextState) {
    const current = this.state;

    // define allowed transition state
    const allowedTransitions = {
      IDLE: ["ROUTING"],
      ROUTING: ["QUEUED"],
      QUEUED: ["SENDING"],
      SENDING: ["IN_TRANSIT", "ERROR"],
      IN_TRANSIT: ["ARRIVED", "ERROR"],
      ARRIVED: [],
      ERROR: ["QUEUED"],
    };

    // ignore if the states are same
    if (current === nextState) {
      return false;
    }

    const allowed = allowedTransitions[current] || [];

    if (!allowed.includes(nextState)) {
      console.warn(`Invalid transition for ${this.id}: ${this.state} -> ${nextState}`);
      return false;
    }

    // apply transition
    const prevState = this.state;

    this.state = nextState;
    this.updatedAt = Date.now();

    this.history.push({
      from: prevState,
      to: nextState,
      at: this.updatedAt
    });

    console.log(`Transitioned: [${this.id}] ${current} -> ${nextState}`);

    return true;
  }

  setRoute(route) {
    if (!route || route.includes(undefined)) {
      console.error("Invalid route: ", route);
      return;
    }
    this.route = route;
  }

  updatePosition(node) {
    // this.currentNode = node;
    this.currentNode = this.route.indexOf(node);
    this.updatedAt = Date.now();
  }

  isFinished() {
    return this.state === STATES.ARRIVED || this.state === STATES.ERROR;
  }
}
