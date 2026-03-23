// phaseModels.js
//Файл содержит модели операций и узлов децентрализованной системы бронирования парковок. Каждый узел самостоятельно оценивает свою нагрузку и может обмениваться задачами с соседними узлами.
class ParkingOperation {
  constructor({
    operationId,
    userId,
    parkingId = null,
    type = 'booking',
    estimatedLoad = 1,
    payload = {}
  }) {
    this.operationId = operationId;
    this.userId = userId;
    this.parkingId = parkingId;
    this.type = type; // booking | search | extend | cancel | analytics | sync
    this.estimatedLoad = estimatedLoad;
    this.payload = payload;
    this.createdAt = new Date().toISOString();
  }
}

class DecentralizedNode {
  constructor(nodeId, role = 'service-node') {
    this.nodeId = nodeId;
    this.role = role;
    this.neighbors = [];
    this.tasks = [];
    this.metrics = {
      activeRequests: 0,
      dbOperations: 0,
      avgResponseTime: 0,
      localQueue: 0
    };
  }

  connect(node) {
    if (!this.neighbors.some(n => n.nodeId === node.nodeId)) {
      this.neighbors.push(node);
    }
    if (!node.neighbors.some(n => n.nodeId === this.nodeId)) {
      node.neighbors.push(this);
    }
  }

  addTask(task) {
    this.tasks.push(task);
    this.metrics.activeRequests = this.tasks.length;
    this.metrics.dbOperations += 1;
    this.metrics.localQueue = this.tasks.length;
  }

  receiveTasks(tasks) {
    for (const task of tasks) {
      this.tasks.push(task);
    }
    this.metrics.activeRequests = this.tasks.length;
    this.metrics.localQueue = this.tasks.length;
  }

  extractTasks(count = 1) {
    const sorted = [...this.tasks].sort((a, b) => b.estimatedLoad - a.estimatedLoad);
    const selected = sorted.slice(0, count);

    this.tasks = this.tasks.filter(
      task => !selected.some(sel => sel.operationId === task.operationId)
    );

    this.metrics.activeRequests = this.tasks.length;
    this.metrics.localQueue = this.tasks.length;
    return selected;
  }

  calculateLoad() {
    const taskLoad = this.tasks.reduce((sum, task) => sum + task.estimatedLoad, 0);
    const responsePenalty = this.metrics.avgResponseTime * 0.3;
    const dbPenalty = this.metrics.dbOperations * 0.2;
    const queuePenalty = this.metrics.localQueue * 0.5;

    return Number((taskLoad + responsePenalty + dbPenalty + queuePenalty).toFixed(2));
  }

  getState() {
    return {
      nodeId: this.nodeId,
      role: this.role,
      taskCount: this.tasks.length,
      neighborCount: this.neighbors.length,
      load: this.calculateLoad()
    };
  }

  isOverloaded(threshold = 7) {
    return this.calculateLoad() > threshold;
  }

  isUnderloaded(threshold = 3.5) {
    return this.calculateLoad() < threshold;
  }

  findBestNeighborForTransfer() {
    if (this.neighbors.length === 0) return null;

    const sorted = [...this.neighbors].sort(
      (a, b) => a.calculateLoad() - b.calculateLoad()
    );

    return sorted[0];
  }
}

module.exports = {
  ParkingOperation,
  DecentralizedNode
};