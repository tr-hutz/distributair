class QueueManager {
  constructor() {
    this.queue = [];
  }

  enqueue(shiptment) {
    this.queue.push(shiptment);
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