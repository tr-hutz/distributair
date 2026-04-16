const mqtt = require("mqtt").connect("mqtt://localhost");

mqtt.publish("tube/cmd/shipment/create", JSON.stringify({ from: "A", to: "C" }));
mqtt.publish("tube/cmd/shipment/create", JSON.stringify({ from: "A", to: "B" }));
