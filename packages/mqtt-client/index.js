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
        return;
      }

      for (const { topicFilter, handler } of this.handlers) {
        if (this.matchTopic(topic, topicFilter)) {
          handler(parsed, topic);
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
    this.handlers.push({ topicFilter: topic, handler });
  }

  // wildcard matcher
  matchTopic(topic, filter) {
    const t = topic.split("/");
    const f = filter.split("/");

    for (let i = 0; i < f.length; i++) {
      if (f[i] === "#") { return true; }
      if (f[i] === "+") { continue; }
      if (t[i] !== f[i]) { return false; }
    }

    return t.length === f.length;
  }
}

export default MqttClient;