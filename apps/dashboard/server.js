import express from "express";
import http from "http";

import { Server } from "socket.io";

import MqttClient from "../../packages/mqtt-client/index.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const mqtt = new MqttClient("mqtt://localhost");

// serve static
app.use(express.static("dashboard/public"));

// relay MQTT -> WebSocket
mqtt.subscribe("tube/route", (msg) => {
  io.emit("route", msg);
});

mqtt.subscribe("tube/evt/sensor/#", (msg, topic) => {
  const node = topic.split("/").pop();

  io.emit("position", {
    id: msg.id,
    node
  });
});

server.listen(3000, () => {
  console.log("Dashboard running on http://localhost:3000");
});
