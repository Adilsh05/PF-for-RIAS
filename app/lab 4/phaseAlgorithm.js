// phaseAlgorithm.js
//Файл реализует фазовый алгоритм децентрализованной балансировки. На каждой фазе перегруженные узлы анализируют состояние соседей и передают часть задач тем узлам, которые имеют меньшую нагрузку.
function runBalancingPhase(nodes, phaseNumber = 1) {
  const operations = [];

  for (const node of nodes) {
    if (!node.isOverloaded(7)) continue;

    const target = node.findBestNeighborForTransfer();
    if (!target) continue;

    const sourceLoad = node.calculateLoad();
    const targetLoad = target.calculateLoad();

    if (targetLoad >= sourceLoad) continue;

    const tasksToMove = node.extractTasks(1);
    if (tasksToMove.length === 0) continue;

    target.receiveTasks(tasksToMove);

    operations.push({
      phase: phaseNumber,
      from: node.nodeId,
      to: target.nodeId,
      movedOperationIds: tasksToMove.map(t => t.operationId),
      sourceLoadBefore: sourceLoad,
      targetLoadBefore: targetLoad,
      sourceLoadAfter: node.calculateLoad(),
      targetLoadAfter: target.calculateLoad()
    });
  }

  return operations;
}

function runPhaseAlgorithm(nodes, maxPhases = 3) {
  const history = [];

  for (let phase = 1; phase <= maxPhases; phase++) {
    const operations = runBalancingPhase(nodes, phase);

    history.push({
      phase,
      operations,
      snapshot: nodes.map(node => node.getState())
    });

    if (operations.length === 0) {
      break;
    }
  }

  return history;
}

function printPhaseHistory(history) {
  console.log('\n=== РЕЗУЛЬТАТ ФАЗОВОГО АЛГОРИТМА ===');

  for (const phaseEntry of history) {
    console.log(`\n--- Фаза ${phaseEntry.phase} ---`);

    if (phaseEntry.operations.length === 0) {
      console.log('На данной фазе перенос задач не выполнялся.');
    } else {
      for (const op of phaseEntry.operations) {
        console.log(
          `Перенос ${op.movedOperationIds.join(', ')} из ${op.from} в ${op.to} | ` +
          `load: ${op.sourceLoadBefore} -> ${op.sourceLoadAfter}, ` +
          `${op.targetLoadBefore} -> ${op.targetLoadAfter}`
        );
      }
    }

    console.log('Снимок состояния узлов:');
    for (const node of phaseEntry.snapshot) {
      console.log(
        `[${node.role}] ${node.nodeId} | tasks=${node.taskCount} | neighbors=${node.neighborCount} | load=${node.load}`
      );
    }
  }
}

module.exports = {
  runBalancingPhase,
  runPhaseAlgorithm,
  printPhaseHistory
};