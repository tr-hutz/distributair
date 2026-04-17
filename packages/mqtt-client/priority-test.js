import MqttClient from "./index.js";

const mqtt = new MqttClient("mqtt://localhost");

function send({ id, from, to, priority }) {
  mqtt.publish("tube/cmd/shipment/create", {
    id, from, to, priority
  });

  console.log(`Sent ${id} | ${from} -> ${to} | P${priority}`);
}

// delay helper
function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

(async () => {
  console.log("\n=== TEST: PRIORITY ORDER ===\n");

  send({ id: "TX1", from: "A", to: "C", priority: 1, slaMs: 30000 }); // low
  await sleep(200);

  send({ id: "TX2", from: "A", to: "B", priority: 3, slaMs: 5000 }); // high
  await sleep(200);

  send({ id: "TX3", from: "A", to: "C", priority: 2, slaMs: 3000 }); // normal
})();
