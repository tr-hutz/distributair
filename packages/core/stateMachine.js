export const STATES = {
  IDLE: "IDLE",
  LOADING: "LOADING",
  ROUTING: "ROUTING",
  SENDING: "SENDING",
  IN_TRANSIT: "IN_TRANSIT",
  ARRIVED: "ARRIVED",
  ERROR: "ERROR"
};

export class Shipment {
  constructor(id, from, to) {
    this.id = id;
    this.from = from;
    this.to = to;
    this.state = STATES.IDLE;
  }

  transition(newState) {
    console.log(`[${this.id}] ${this.state} -> ${newState}`);
    this.state = newState;
  }
}

// export default { Shipment, STATES };
