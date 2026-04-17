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
  constructor(id, from, to) {
    this.id = id;
    this.from = from;
    this.to = to;

    this.state = STATES.IDLE;
    this.route = [];
    this.currentNode = null;

    this.history = [];
    this.createdAt = Date.now();
    this.updatedAt = Date.now();

    this.retryCount = 0;
    this.maxRetries = 2;
  }

  transition(newState) {
    const allowed = TRANSITIONS[this.state] || [];

    if (!allowed.includes(newState)) {
      console.warn(`Invalid transition for ${this.id}: ${this.state} -> ${newState}`);
      return false;
    }

    const prevState = this.state;

    this.state = newState;
    this.updatedAt = Date.now();

    this.history.push({
      from: prevState,
      to: newState,
      at: this.updatedAt
    });

    console.log(`[${this.id}] ${prevState} -> ${newState}`);

    return true;
  }

  setRoute(route) {
    this.route = Object.freeze([...route]);
  }

  updatePosition(node) {
    this.currentNode = node;
    this.updatedAt = Date.now();
  }

  isFinished() {
    return this.state === STATES.ARRIVED || this.state === STATES.ERROR;
  }
}
