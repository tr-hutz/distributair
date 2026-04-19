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
  const { id, route, meta } = msg;

  console.log(`\nSimulating shipment: ${id}`);
  console.log(`Route: ${route.join(" -> ")}`);

  if (activeShipments[id]) {
    console.log(`Shipment ${id} already running`);
    return;
  }

  activeShipments[id] = true;

  const shipmentState = {};

  if (!shipmentState[id]) {
    shipmentState[id] = { failedOnce: false };
  }

  for (let i = 0; i < route.length; i++) {
    const node = route[i];

    await sleep(getDelay());

    console.log(`${id} at ${node}`);

    // failure handling
    if (meta.failType === "FAIL_AT_NODE" && node === meta.failNode) {
      console.log(`FAIL_AT_NODE ${id} at ${node}`);

      mqtt.publish("tube/evt/error/device1", {
        id,
        message: `Failure at ${node}`
      });

      delete activeShipments[id];
      return;
    }

    // RETRY (fail once)
    if (meta.failType === "RETRY" && node === meta.failNode) {
      if (!shipmentState[id].failedOnce) {
        shipmentState[id].failedOnce = true;

        console.log(`FAIL_ONCE ${id} at ${node}`);

        mqtt.publish("tube/evt/error/device1", {
          id,
          message: `Retry failure at ${node} (once)`
        });

        delete activeShipments[id];
        return;
      }
    }

    // normal sensor event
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
}, 2000);
