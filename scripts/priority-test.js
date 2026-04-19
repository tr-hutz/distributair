import MqttClient from "../packages/mqtt-client/index.js";

const mqtt = new MqttClient("mqtt://localhost");

function send(data) {
  mqtt.publish("tube/cmd/shipment/create", data);
  console.log(JSON.stringify(data));
}

// delay helper
function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

(async () => {
  console.log("\n=== TEST: PRIORITY ORDER ===\n");

  send({ id: "TX1", from: "A", to: "C", priority: 1, slaMs: 10000, type: "SUCCESS" }); // low
  // await sleep(200);

  send({ id: "TX2", from: "A", to: "B", priority: 3, slaMs: 5000, type: "FAIL", failType: "FAIL_AT_NODE", failNode: "HUB" }); // high
  // await sleep(200);

  send({ id: "TX3", from: "A", to: "C", priority: 2, slaMs: 3000, type: "SUCCESS" }); // normal
})();
