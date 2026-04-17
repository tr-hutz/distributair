class QueueManager {
  constructor() {
    this.queue = [];
  }

  // enqueu with priority + fairness
  enqueue(shipment) {
    this.queue.push(shipment);

    this.sortQueue();

    console.log("Queue: ", this.queue.map((s) => `${s.id}(P${s.priority})`));
  }

  // sort priority + age
  sortQueue() {
    this.queue.sort((a, b) => {
      // high priority first
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }

      // priority fairness (FIFO)
      return a.createdAt - b.createdAt;
    });
  }

  dequeue() {
    return this.queue.shift();
  }

  // smart dequeue to skip the locked
  dequeueAvailable(lockManager) {
    for (let i = 0; i < this.queue.length; i++) {
      const shipment = this.queue[i];

      if (lockManager.isRouteAvailable(shipment.route)) {
        this.queue.splice(i, 1);
        return shipment;
      }
    }
    return null;
  }

  peek() {
    return this.queue[0];
  }

  isEmpty() {
    return this.queue.length === 0;
  }
}

export default QueueManager;