// echoAlgorithm.js
//Файл реализует волновой алгоритм «Эхо», используемый для сбора информации о состоянии узлов и вычисления суммарной нагрузки распределенной системы.
function runEchoWave(initiatorNode) {
  const visited = new Set();
  const snapshot = [];
  const edgesTraversed = [];

  function visit(node, parentId = null) {
    visited.add(node.nodeId);

    for (const nextNode of node.outgoing) {
      if (!visited.has(nextNode.nodeId)) {
        edgesTraversed.push({
          from: node.nodeId,
          to: nextNode.nodeId,
          type: 'forward-wave'
        });

        visit(nextNode, node.nodeId);

        edgesTraversed.push({
          from: nextNode.nodeId,
          to: node.nodeId,
          type: 'echo-response'
        });
      }
    }

    const state = node.getState();

    snapshot.push({
      ...state,
      parentId
    });

    return state;
  }

  const initiatorState = visit(initiatorNode, null);

  return {
    initiator: initiatorNode.nodeId,
    visitedCount: visited.size,
    edgesTraversed,
    snapshot,
    initiatorState
  };
}

function calculateGlobalLoad(snapshot) {
  return Number(
    snapshot.reduce((sum, node) => sum + node.load, 0).toFixed(2)
  );
}

function printEchoResult(result) {
  console.log('\n=== РЕЗУЛЬТАТ АЛГОРИТМА ЭХО ===');
  console.log('Инициатор:', result.initiator);
  console.log('Посещено узлов:', result.visitedCount);
  console.log('-------------------------------');

  for (const node of result.snapshot) {
    console.log(
      `[${node.role}] ${node.nodeId} | tasks=${node.taskCount} | load=${node.load} | parent=${node.parentId || 'none'}`
    );
  }

  console.log('-------------------------------');
  console.log('Суммарная нагрузка графа:', calculateGlobalLoad(result.snapshot));
}

module.exports = {
  runEchoWave,
  calculateGlobalLoad,
  printEchoResult
};