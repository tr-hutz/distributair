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
    const now = Date.now();

    this.queue.sort((a, b) => {
      const slackA = a.deadline - now;
      const slackB = b.deadline - now;

      // slack first
      if (slackA !== slackB) {
        return slackA - slackB;
      }

      // high priority
      return b.priority - a.priority;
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

  snapshot() {
    return this.queue.map(s => ({
      id: s.id,
      priority: s.priority,
      deadline: s.deadline
    }));
  }
}


export default QueueManager;