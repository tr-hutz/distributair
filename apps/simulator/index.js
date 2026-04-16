import MqttClient from "../../packages/mqtt-client/index.js";

const mqtt = new MqttClient("mqtt://localhost");

mqtt.subscribe("tube/route", (msg) => {
  console.log("Simulating route: ", msg.route);

  let i = 0;

  const interval = setInterval(() => {
    if (i >= msg.route.length) {
      clearInterval(interval);
      console.log(`Shiptment ${msg.id} ARRIVED`);
      return;
    }

    const node = msg.route[i];
    console.log(`Carrier at ${node}`);

    mqtt.publish(`tube/sensor/${node}`, {
      id: msg.id,
      node
    });

    i++;
  }, 2000);
});
