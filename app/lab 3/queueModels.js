// queueModels.js
//Файл содержит модели заданий, очередей сообщений и узлов распределенной системы бронирования парковок. Передача служебных сообщений между узлами имитирует обмен через очереди.
class ParkingJob {
  constructor({
    jobId,
    userId,
    parkingId = null,
    type = 'booking',
    estimatedLoad = 1,
    payload = {}
  }) {
    this.jobId = jobId;
    this.userId = userId;
    this.parkingId = parkingId;
    this.type = type; // booking | search | extend | cancel | analytics
    this.estimatedLoad = estimatedLoad;
    this.payload = payload;
    this.createdAt = new Date().toISOString();
  }
}

class QueueMessage {
  constructor({
    messageId,
    from,
    to,
    type = 'FINN_WAVE',
    payload = {}
  }) {
    this.messageId = messageId;
    this.from = from;
    this.to = to;
    this.type = type; // FINN_WAVE | FINN_REPLY | TASK_TRANSFER
    this.payload = payload;
    this.createdAt = new Date().toISOString();
  }
}

class MessageQueue {
  constructor(queueName) {
    this.queueName = queueName;
    this.messages = [];
  }

  enqueue(message) {
    this.messages.push(message);
  }

  dequeue() {
    if (this.messages.length === 0) return null;
    return this.messages.shift();
  }

  size() {
    return this.messages.length;
  }

  isEmpty() {
    return this.messages.length === 0;
  }
}

class QueueNode {
  constructor(nodeId, role = 'service-node') {
    this.nodeId = nodeId;
    this.role = role;
    this.neighbors = [];
    this.tasks = [];
    this.inbox = new MessageQueue(`${nodeId}-INBOX`);
    this.metrics = {
      activeRequests: 0,
      dbOperations: 0,
      avgResponseTime: 0,
      queuePressure: 0
    };
  }

  connect(node) {
    if (!this.neighbors.some(n => n.nodeId === node.nodeId)) {
      this.neighbors.push(node);
    }
  }

  addTask(task) {
    this.tasks.push(task);
    this.metrics.activeRequests = this.tasks.length;
    this.metrics.dbOperations += 1;
  }

  receiveTasks(tasks) {
    for (const task of tasks) {
      this.tasks.push(task);
    }
    this.metrics.activeRequests = this.tasks.length;
  }

  extractHeavyTasks(count = 1) {
    const sorted = [...this.tasks].sort((a, b) => b.estimatedLoad - a.estimatedLoad);
    const selected = sorted.slice(0, count);

    this.tasks = this.tasks.filter(
      task => !selected.some(sel => sel.jobId === task.jobId)
    );

    this.metrics.activeRequests = this.tasks.length;
    return selected;
  }

  calculateLoad() {
    const taskLoad = this.tasks.reduce((sum, task) => sum + task.estimatedLoad, 0);
    const responsePenalty = this.metrics.avgResponseTime * 0.3;
    const dbPenalty = this.metrics.dbOperations * 0.4;
    const queuePenalty = this.metrics.queuePressure * 0.5;

    return Number((taskLoad + responsePenalty + dbPenalty + queuePenalty).toFixed(2));
  }

  getState() {
    return {
      nodeId: this.nodeId,
      role: this.role,
      neighbors: this.neighbors.map(n => n.nodeId),
      taskCount: this.tasks.length,
      inboxSize: this.inbox.size(),
      load: this.calculateLoad()
    };
  }
}

class FinnCoordinator {
  constructor(nodeId = 'FINN-COORDINATOR') {
    this.nodeId = nodeId;
    this.snapshot = [];
  }

  saveSnapshot(snapshot) {
    this.snapshot = snapshot;
  }

  rebalance(nodes) {
    const overloaded = this.snapshot.filter(n => n.load > 7);
    const underloaded = this.snapshot.filter(n => n.load < 3.5);
    const operations = [];

    for (const sourceInfo of overloaded) {
      const sourceNode = nodes.find(n => n.nodeId === sourceInfo.nodeId);
      if (!sourceNode || sourceNode.tasks.length === 0) continue;

      const targetInfo = underloaded.find(n => n.nodeId !== sourceNode.nodeId);
      if (!targetInfo) continue;

      const targetNode = nodes.find(n => n.nodeId === targetInfo.nodeId);
      if (!targetNode) continue;

      const movedTasks = sourceNode.extractHeavyTasks(1);
      if (movedTasks.length === 0) continue;

      targetNode.receiveTasks(movedTasks);

      operations.push({
        from: sourceNode.nodeId,
        to: targetNode.nodeId,
        movedJobIds: movedTasks.map(t => t.jobId)
      });
    }

    return operations;
  }
}

module.exports = {
  ParkingJob,
  QueueMessage,
  MessageQueue,
  QueueNode,
  FinnCoordinator
};