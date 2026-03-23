// graphModels.js
//Файл содержит модели запросов и сервисных узлов распределенной системы бронирования парковок, представленной в виде произвольного ориентированного графа, а также координатор централизованной балансировки.
class ParkingRequest {
  constructor({
    requestId,
    userId,
    parkingId = null,
    type = 'search',
    estimatedLoad = 1,
    payload = {}
  }) {
    this.requestId = requestId;
    this.userId = userId;
    this.parkingId = parkingId;
    this.type = type; // search | booking | cancel | extend | analytics | notification
    this.estimatedLoad = estimatedLoad;
    this.payload = payload;
    this.createdAt = new Date().toISOString();
  }
}

class GraphNode {
  constructor(nodeId, role = 'service-node') {
    this.nodeId = nodeId;
    this.role = role; // coordinator | search-service | booking-service | analytics-service ...
    this.outgoing = [];
    this.incoming = [];
    this.tasks = [];
    this.metrics = {
      activeRequests: 0,
      dbOperations: 0,
      avgResponseTime: 0,
      errorRate: 0
    };
  }

  connectTo(targetNode) {
    if (!this.outgoing.some(node => node.nodeId === targetNode.nodeId)) {
      this.outgoing.push(targetNode);
      targetNode.incoming.push(this);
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
      task => !selected.some(sel => sel.requestId === task.requestId)
    );

    this.metrics.activeRequests = this.tasks.length;
    return selected;
  }

  calculateLoad() {
    const taskLoad = this.tasks.reduce((sum, task) => sum + task.estimatedLoad, 0);
    const dbPenalty = this.metrics.dbOperations * 0.4;
    const responsePenalty = this.metrics.avgResponseTime * 0.3;
    const errorPenalty = this.metrics.errorRate * 10;

    return Number((taskLoad + dbPenalty + responsePenalty + errorPenalty).toFixed(2));
  }

  getState() {
    return {
      nodeId: this.nodeId,
      role: this.role,
      outgoingCount: this.outgoing.length,
      incomingCount: this.incoming.length,
      taskCount: this.tasks.length,
      load: this.calculateLoad()
    };
  }
}

class GraphCoordinator {
  constructor(nodeId = 'GRAPH-COORDINATOR') {
    this.nodeId = nodeId;
    this.snapshot = [];
  }

  saveSnapshot(snapshot) {
    this.snapshot = snapshot;
  }

  getOverloaded(threshold = 7) {
    return this.snapshot.filter(node => node.load > threshold);
  }

  getUnderloaded(threshold = 3.5) {
    return this.snapshot.filter(node => node.load < threshold);
  }

  rebalance(nodes) {
    const overloaded = this.getOverloaded(7);
    const underloaded = this.getUnderloaded(3.5);
    const operations = [];

    for (const sourceInfo of overloaded) {
      const sourceNode = nodes.find(n => n.nodeId === sourceInfo.nodeId);
      if (!sourceNode || sourceNode.tasks.length === 0) continue;

      let targetNode = null;

      for (const candidateInfo of underloaded) {
        const candidate = nodes.find(n => n.nodeId === candidateInfo.nodeId);
        if (!candidate || candidate.nodeId === sourceNode.nodeId) continue;

        const hasConnection =
          sourceNode.outgoing.some(n => n.nodeId === candidate.nodeId) ||
          candidate.outgoing.some(n => n.nodeId === sourceNode.nodeId);

        if (hasConnection) {
          targetNode = candidate;
          break;
        }
      }

      if (!targetNode) {
        targetNode = nodes.find(
          n => underloaded.some(u => u.nodeId === n.nodeId) && n.nodeId !== sourceNode.nodeId
        );
      }

      if (!targetNode) continue;

      const movedTasks = sourceNode.extractHeavyTasks(1);
      if (movedTasks.length > 0) {
        targetNode.receiveTasks(movedTasks);

        operations.push({
          from: sourceNode.nodeId,
          to: targetNode.nodeId,
          movedRequestIds: movedTasks.map(task => task.requestId)
        });
      }
    }

    return operations;
  }
}

module.exports = {
  ParkingRequest,
  GraphNode,
  GraphCoordinator
};