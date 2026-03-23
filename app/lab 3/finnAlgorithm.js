// finnAlgorithm.js
//Файл реализует демонстрационный вариант алгоритма Финна, при котором инициатор распространяет волну сообщений по сети узлов, а затем получает ответы с информацией о локальной нагрузке.
const { QueueMessage } = require('./queueModels');

function runFinnWave(initiatorNode) {
  const visited = new Set();
  const snapshot = [];
  const messageLog = [];
  let messageCounter = 1;

  function nextMessageId() {
    return `MSG-${String(messageCounter++).padStart(3, '0')}`;
  }

  function forwardWave(node, parentId = null) {
    visited.add(node.nodeId);

    for (const neighbor of node.neighbors) {
      if (!visited.has(neighbor.nodeId)) {
        const waveMessage = new QueueMessage({
          messageId: nextMessageId(),
          from: node.nodeId,
          to: neighbor.nodeId,
          type: 'FINN_WAVE',
          payload: {
            parentId: node.nodeId,
            visited: Array.from(visited)
          }
        });

        neighbor.inbox.enqueue(waveMessage);
        messageLog.push({
          messageId: waveMessage.messageId,
          from: waveMessage.from,
          to: waveMessage.to,
          type: waveMessage.type
        });

        forwardWave(neighbor, node.nodeId);

        const replyMessage = new QueueMessage({
          messageId: nextMessageId(),
          from: neighbor.nodeId,
          to: node.nodeId,
          type: 'FINN_REPLY',
          payload: {
            state: neighbor.getState()
          }
        });

        node.inbox.enqueue(replyMessage);
        messageLog.push({
          messageId: replyMessage.messageId,
          from: replyMessage.from,
          to: replyMessage.to,
          type: replyMessage.type
        });
      }
    }

    snapshot.push({
      ...node.getState(),
      parentId
    });
  }

  forwardWave(initiatorNode, null);

  return {
    initiator: initiatorNode.nodeId,
    visitedCount: visited.size,
    snapshot,
    messageLog
  };
}

function printFinnResult(result) {
  console.log('\n=== РЕЗУЛЬТАТ АЛГОРИТМА ФИННА ===');
  console.log('Инициатор:', result.initiator);
  console.log('Посещено узлов:', result.visitedCount);
  console.log('-------------------------------');

  for (const node of result.snapshot) {
    console.log(
      `[${node.role}] ${node.nodeId} | tasks=${node.taskCount} | inbox=${node.inboxSize} | load=${node.load} | parent=${node.parentId || 'none'}`
    );
  }

  console.log('-------------------------------');
  console.log('Переданные сообщения:', result.messageLog.length);
}

module.exports = {
  runFinnWave,
  printFinnResult
};