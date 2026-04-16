const mqtt = require("mqtt").connect("mqtt://localhost");

mqtt.publish("tube/send", JSON.stringify({ from: "A", to: "C" }));