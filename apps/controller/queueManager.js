class QueueManager {
  constructor() {
    this.queue = [];
  }

  enqueue(shipment) {
    this.queue.push(shipment);
  }

  dequeue() {
    return this.queue.shift();
  }

  peek() {
    return this.queue[0];
  }

  isEmpty() {
    return this.queue.length === 0;
  }
}

export default QueueManager;