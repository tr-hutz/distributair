import { connect } from "mqtt";

class MqttClient {
  constructor(url) {
    this.client = connect(url);
  }

  publish(topic, message) {
    this.client.publish(topic, JSON.stringify(message));
  }

  subscribe(topic, handler) {
    this.client.subscribe(topic);
    this.client.on("message", (t, msg) => {
      if (t === topic) {
        handler(JSON.parse(msg.toString()));
      }
    });
  }
}

export default MqttClient;