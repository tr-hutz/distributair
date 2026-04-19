import express from "express";
import http from "http";

import { Server } from "socket.io";

import MqttClient from "../../packages/mqtt-client/index.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const mqtt = new MqttClient("mqtt://localhost");

let lastState = null;

// system state
mqtt.subscribe("tube/sys/state", (msg) => {
  lastState = msg;

  console.log("STATE -> WS");

  io.emit("state", msg);
});

// route highlight
mqtt.subscribe("tube/route", (msg) => {
  console.log("ROUTE -> WS: ", msg);

  io.emit("route", msg);
});

// sensor for shipment position
mqtt.subscribe("tube/evt/sensor/+", (msg, topic) => {
  const node = topic.split("/").pop();

  console.log("POSITION -> WS: ", msg.id, node);

  io.emit("position", {
    id: msg.id,
    node
  });
});

mqtt.subscribe("tube/evt/error/+", (msg) => {
  console.log("ERROR -> WS", msg);

  io.emit("error", msg);
});

io.on("connection", (socket) => {
  console.log("Client connected");

  if (lastState) {
    socket.emit("state", lastState);
  }
});

// serve static
app.use(express.static("dashboard/public"));

server.listen(3000, () => {
  console.log("Dashboard running on http://localhost:3000");
});
