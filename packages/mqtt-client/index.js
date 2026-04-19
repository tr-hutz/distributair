import { connect } from "mqtt";

class MqttClient {
  constructor(url) {
    this.client = connect(url);
    this.handlers = [];

    this.client.on("message", (topic, msg) => {
      let parsed;
      try {
        parsed = JSON.parse(msg.toString());
      } catch {
        console.error("Invalid JSON: ", msg.toString());
        return;
      }

      // dispatch to all matching handlers
      for (const sub of this.handlers) {
        if (this.matchTopic(topic, sub.topic)) {
          sub.handler(parsed, topic);
        }
      }
    });

    this.client.on("error", (err) => {
      console.error("MQTT client error: ", err.message);
    });
  }

  publish(topic, message) {
    this.client.publish(topic, JSON.stringify(message));
  }

  subscribe(topic, handler) {
    this.client.subscribe(topic);
    this.handlers.push({ topic, handler });

    console.log(`Subscribed: ${topic}`);
  }

  // wildcard matcher
  matchTopic(topic, filter) {
    const t = topic.split("/");
    const f = filter.split("/");

    for (let i = 0; i < f.length; i++) {
      const p = t[i];
      const a = f[i];

      if (p === "#") { return true; }
      if (p === "+") { continue; }
      if (p !== a) { return false; }
    }

    return t.length === f.length;
  }
}

export default MqttClient;