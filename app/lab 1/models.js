// models.js
//Файл содержит модели распределенной системы бронирования парковок: задачу обработки запроса, вычислительный узел и центральный координатор балансировки.
class ParkingTask {
  constructor({
    taskId,
    userId,
    parkingId,
    type = 'booking',
    priority = 1,
    estimatedLoad = 1,
    startTime = null,
    endTime = null
  }) {
    this.taskId = taskId;
    this.userId = userId;
    this.parkingId = parkingId;
    this.type = type; // booking | search | extend | cancel
    this.priority = priority;
    this.estimatedLoad = estimatedLoad;
    this.startTime = startTime;
    this.endTime = endTime;
    this.createdAt = new Date().toISOString();
  }
}

class TreeNode {
  constructor(nodeId, nodeType = 'parking-node') {
    this.nodeId = nodeId;
    this.nodeType = nodeType; // coordinator | region-node | parking-node
    this.children = [];
    this.parent = null;
    this.tasks = [];
    this.localMetrics = {
      activeRequests: 0,
      dbOperations: 0,
      avgResponseTime: 0
    };
  }

  addChild(node) {
    node.parent = this;
    this.children.push(node);
  }

  addTask(task) {
    this.tasks.push(task);
    this.localMetrics.activeRequests += 1;
    this.localMetrics.dbOperations += 1;
  }

  removeHeaviestTasks(count = 1) {
    const sorted = [...this.tasks].sort((a, b) => b.estimatedLoad - a.estimatedLoad);
    const toMove = sorted.slice(0, count);

    this.tasks = this.tasks.filter(
      t => !toMove.some(moved => moved.taskId === t.taskId)
    );

    this.localMetrics.activeRequests = this.tasks.length;
    return toMove;
  }

  receiveTasks(tasks) {
    for (const task of tasks) {
      this.tasks.push(task);
    }
    this.localMetrics.activeRequests = this.tasks.length;
  }

  calculateLoad() {
    const taskLoad = this.tasks.reduce((sum, task) => sum + task.estimatedLoad, 0);
    const responsePenalty = this.localMetrics.avgResponseTime * 0.2;
    const dbPenalty = this.localMetrics.dbOperations * 0.3;

    return Number((taskLoad + responsePenalty + dbPenalty).toFixed(2));
  }

  getState() {
    return {
      nodeId: this.nodeId,
      nodeType: this.nodeType,
      childCount: this.children.length,
      taskCount: this.tasks.length,
      load: this.calculateLoad()
    };
  }
}

class CentralCoordinator {
  constructor(rootNode) {
    this.rootNode = rootNode;
    this.lastSnapshot = [];
  }

  saveSnapshot(snapshot) {
    this.lastSnapshot = snapshot;
  }

  findOverloadedNodes(threshold = 6) {
    return this.lastSnapshot.filter(node => node.load > threshold);
  }

  findUnderloadedNodes(threshold = 3) {
    return this.lastSnapshot.filter(node => node.load < threshold);
  }

  balanceTree(allNodes) {
    const overloaded = this.findOverloadedNodes(6);
    const underloaded = this.findUnderloadedNodes(3);

    const operations = [];

    for (const sourceInfo of overloaded) {
      const sourceNode = allNodes.find(n => n.nodeId === sourceInfo.nodeId);
      if (!sourceNode || sourceNode.tasks.length === 0) continue;

      const targetInfo = underloaded.find(n => n.nodeId !== sourceNode.nodeId);
      if (!targetInfo) continue;

      const targetNode = allNodes.find(n => n.nodeId === targetInfo.nodeId);
      if (!targetNode) continue;

      const tasksToMove = sourceNode.removeHeaviestTasks(1);
      if (tasksToMove.length > 0) {
        targetNode.receiveTasks(tasksToMove);

        operations.push({
          from: sourceNode.nodeId,
          to: targetNode.nodeId,
          movedTaskIds: tasksToMove.map(t => t.taskId)
        });
      }
    }

    return operations;
  }
}

module.exports = {
  ParkingTask,
  TreeNode,
  CentralCoordinator
};