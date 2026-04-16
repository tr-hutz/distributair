import MqttClient from "../../packages/mqtt-client/index.js";
import { Shipment, STATES } from "../../packages/core/stateMachine.js";

import findRoute from "../../packages/core/router.js";
import graph from "../../config/node.json" with { type: 'json' };

const mqtt = new MqttClient("mqtt://localhost");

let shipments = {};

mqtt.subscribe("tube/send", (msg) => {
  const id = "TX" + Date.now();
  const shipment = new Shipment(id, msg.from, msg.to);

  shipments[id] = shipment;
  shipment.transition(STATES.ROUTING);

  console.log('Current graph: ', graph);
  const route = findRoute(graph, msg.from, msg.to);
  console.log('Routing: ', route);

  if (!route) {
    shipment.transition(STATES.ERROR);
    return;
  }

  console.log(`Route ${route.join(" -> ")}`);

  shipment.transition(STATES.SENDING);

  mqtt.publish("tube/route", { id, route });
});
