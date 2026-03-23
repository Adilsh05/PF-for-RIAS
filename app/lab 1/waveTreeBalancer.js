// waveTreeBalancer.js
//Файл реализует волновой алгоритм обхода древовидной топологии, позволяющий собрать сведения о локальной и суммарной нагрузке узлов.
function collectWaveFromTree(rootNode) {
  const snapshot = [];

  function dfs(node) {
    const childResults = [];

    for (const child of node.children) {
      childResults.push(dfs(child));
    }

    const localState = node.getState();

    const subtreeLoad =
      localState.load +
      childResults.reduce((sum, child) => sum + child.subtreeLoad, 0);

    const subtreeTaskCount =
      localState.taskCount +
      childResults.reduce((sum, child) => sum + child.subtreeTaskCount, 0);

    snapshot.push({
      nodeId: localState.nodeId,
      nodeType: localState.nodeType,
      taskCount: localState.taskCount,
      load: localState.load,
      subtreeLoad: Number(subtreeLoad.toFixed(2)),
      subtreeTaskCount
    });

    return {
      nodeId: node.nodeId,
      subtreeLoad,
      subtreeTaskCount
    };
  }

  const result = dfs(rootNode);

  return {
    rootNodeId: rootNode.nodeId,
    totalTreeLoad: Number(result.subtreeLoad.toFixed(2)),
    totalTaskCount: result.subtreeTaskCount,
    snapshot
  };
}

function printTreeSnapshot(waveResult) {
  console.log('\n=== СНИМОК СОСТОЯНИЯ ДЕРЕВА ===');
  console.log('Корень:', waveResult.rootNodeId);
  console.log('Общая нагрузка:', waveResult.totalTreeLoad);
  console.log('Всего задач:', waveResult.totalTaskCount);
  console.log('-------------------------------');

  for (const item of waveResult.snapshot) {
    console.log(
      `[${item.nodeType}] ${item.nodeId} | ` +
      `tasks=${item.taskCount} | ` +
      `load=${item.load} | ` +
      `subtreeLoad=${item.subtreeLoad}`
    );
  }
}

module.exports = {
  collectWaveFromTree,
  printTreeSnapshot
};