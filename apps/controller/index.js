import MqttClient from "../../packages/mqtt-client/index.js";
import { PRIORITY, Shipment, STATES } from "../../packages/core/stateMachine.js";

import findRoute from "../../packages/core/router.js";
import graph from "../../config/node.json" with { type: 'json' };

import LockManager from "./lockManager.js";
import QueueManager from "./queueManager.js";
import TimeoutManager from "./timeoutManager.js";

const mqtt = new MqttClient("mqtt://localhost");

const lockManager = new LockManager();
const queueManager = new QueueManager();
const timeoutManager = new TimeoutManager();

const shipments = {};

let isProcessing = false;

// receive shipment request
mqtt.subscribe("tube/cmd/shipment/create", (msg) => {
  console.log(`\nIncoming shipment: ${msg.id}: ${msg.from} -> ${msg.to}`);

  const shipment = new Shipment(
    msg.id,
    msg.from,
    msg.to,
    msg.priority || PRIORITY.NORMAL,
    msg.slaMs || 30000 // default 30 seconds
  );

  // for testing only
  shipment.meta = {
    type: msg.type || '',
    failType: msg.failType || '',
    failNode: msg.failNode || ''
  };
  console.log('Meta: ', shipment.meta)

  shipments[shipment.id] = shipment;

  // routing
  shipment.transition(STATES.ROUTING);

  const route = findRoute(graph, shipment.from, shipment.to);

  if (!route) {
    console.error(`No route found for shipment: ${shipment.from} -> ${shipment.to}`);
    shipment.transition(STATES.ERROR);
    publishSystemState();
    return;
  }

  console.log('Routing: ', route);

  shipment.setRoute(route);

  // queue
  shipment.transition(STATES.QUEUED);

  queueManager.enqueue(shipment);

  publishSystemState();

  console.log(`Enqueued ${shipment.id} | ${route.join(" -> ")}`);
  processQueue();
});

// event-driven queue processor
function processQueue() {
  if (isProcessing || queueManager.isEmpty()) {
    return;
  }

  isProcessing = true;

  try {
    const shipment = queueManager.dequeueAvailable(lockManager);

    if (!shipment) {
      return;
    }

    console.log(`Processing ${shipment.id}`, shipment.route);

    // check lock
    if (!lockManager.isRouteAvailable(shipment.route)) {
      console.log(`Waiting (locked): ${shipment.id}`);
      queueManager.enqueue(shipment); // return to queue
      publishSystemState();
      return;
    }

    // lock route
    lockManager.lockRoute(shipment.route);

    // sending
    shipment.transition(STATES.SENDING);

    // start timeout
    timeoutManager.start(
      shipment.id,
      100000, // 10 seconds
      () => handleTimeout(shipment)
    );

    mqtt.publish("tube/route", {
      id: shipment.id,
      route: shipment.route,
      meta: shipment.meta
    });

    console.log(`\nSending ${shipment.id}`);
    publishSystemState();
  } finally {
    isProcessing = false;
  }

  // process next chain
  processQueue();
}

// sensor event tracking
mqtt.subscribe("tube/evt/sensor/#", (msg, topic) => {
  const node = topic.split("/").pop();

  console.log("Sensor:", msg.id, "node:", node);

  const shipment = shipments[msg.id];

  if (!shipment) {
    console.error(`Shipment not found: ${msg.id}`);
    return;
  }

  shipment.updatePosition(node);

  if (shipment.state === STATES.SENDING) {
    shipment.transition(STATES.IN_TRANSIT);
  }

  console.log(`${shipment.id} at ${node}`);

  // arrived
  if (node.toUpperCase() === shipment.to.toUpperCase()) {
    shipment.transition(STATES.ARRIVED);

    // release lock
    lockManager.releaseRoute(shipment.route);
    timeoutManager.clear(shipment.id);

    console.log(`Completed ${shipment.id}`);

    publishSystemState();
    // trigger queue
    processQueue();
  }
});

// error handler
mqtt.subscribe("tube/evt/error/+", (msg) => {
  const shipment = shipments[msg.id];
  if (!shipment) {
    return;
  }

  console.error(`Error from device: ${msg.message}`);

  shipment.transition(STATES.ERROR);

  publishSystemState();

  // make sure lock is release
  if (shipment.route) {
    lockManager.releaseRoute(shipment.route);
  }

  processQueue();
});

// heartbeat log
mqtt.subscribe("tube/sys/heartbeat/+", (msg, topic) => {
  console.log(`${topic} -> ${msg.status}`);
});

function handleTimeout(shipment) {
  console.warn(`Shipment timeout: ${shipment.id}`);

  // avoid double handling
  if (shipment.state === STATES.ARRIVED) {
    return;
  }

  shipment.transition(STATES.ERROR);

  // release lock
  lockManager.releaseRoute(shipment.route);
  timeoutManager.clear(shipment.id);

  console.log(`Force release: ${shipment.id}`);

  // retry logic
  retryShipment(shipment);

  publishSystemState();

  // re-trigger
  processQueue();
}

function retryShipment(shipment) {
  if (shipment.retryCount >= shipment.maxRetries) {
    console.error(`Max retry reached: ${shipment.id}`);
    return;
  }

  shipment.retryCount++;

  console.log(`Retrying ${shipment.id} (${shipment.retryCount}/${shipment.maxRetries})`);

  shipment.transition(STATES.QUEUED);
  queueManager.enqueue(shipment);
}

function publishSystemState() {
  const now = Date.now();

  const shipmentList = Object.values(shipments).map(s => ({
    id: s.id,
    from: s.from,
    to: s.to,
    state: s.state,
    currentNode: s.currentNode,
    route: s.route,
    priority: s.priority,
    deadline: s.deadline,
    slaRemaining: (s.deadline || now) - now
  }));

  mqtt.publish("tube/sys/state", {
    ts: now,
    shipments: shipmentList,
    queue: queueManager.snapshot(),
    locks: lockManager.snapshot()
  });
}

// safety refresh
setInterval(publishSystemState, 1000);
