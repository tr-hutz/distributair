import MqttClient from "../../packages/mqtt-client/index.js";

const mqtt = new MqttClient("mqtt://localhost");

// simulation config
const STEP_DELAY = 1500; // ms between node
const RANDOM_JITTER = 500; // delay variant (for realistic sake)

const activeShipments = {};

// helper
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getDelay() {
  return STEP_DELAY + Math.floor(Math.random() * RANDOM_JITTER);
}

// handle route from controller
mqtt.subscribe("tube/route", async (msg) => {
  const { id, route } = msg;

  console.log(`\nSimulating shipment: ${id}`);
  console.log(`Route: ${route.join(" -> ")}`);

  if (activeShipments[id]) {
    console.log(`Shipment ${id} already running`);
    return;
  }

  activeShipments[id] = true;

  // simulate shipment
  for (let i = 0; i < route.length; i++) {
    const node = route[i];

    await sleep(getDelay());

    console.log(`${id} at ${node}`);

    mqtt.publish(`tube/evt/sensor/${node}`, {
      id: msg.id,
      node: node,
      timestamp: Date.now()
    });
  }

  console.log(`Simulation done: ${id}\n`);

  delete activeShipments[id];
});

// heartbeat
setInterval(() => {
  mqtt.publish("tube/sys/heartbeat/simulator/SIM1", {
    ts: Date.now(),
    status: "ONLINE"
  });
}, 5000);
