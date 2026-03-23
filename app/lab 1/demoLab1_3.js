// demoLab1_3.js
//Файл демонстрирует работу централизованной балансировки: создание дерева узлов, распределение задач бронирования, сбор информации о нагрузке и перенос части задач с перегруженного узла на менее загруженный.
//node demoLab1_3.js
const { ParkingTask, TreeNode, CentralCoordinator } = require('./models');
const { collectWaveFromTree, printTreeSnapshot } = require('./waveTreeBalancer');

// ===== 1. Формируем древовидную топологию =====
const coordinatorNode = new TreeNode('COORD-ROOT', 'coordinator');

const regionCenter = new TreeNode('REGION-CENTER', 'region-node');
const regionStation = new TreeNode('REGION-STATION', 'region-node');

const parkingA = new TreeNode('PARKING-A', 'parking-node');
const parkingB = new TreeNode('PARKING-B', 'parking-node');
const parkingC = new TreeNode('PARKING-C', 'parking-node');
const parkingD = new TreeNode('PARKING-D', 'parking-node');

coordinatorNode.addChild(regionCenter);
coordinatorNode.addChild(regionStation);

regionCenter.addChild(parkingA);
regionCenter.addChild(parkingB);
regionStation.addChild(parkingC);
regionStation.addChild(parkingD);

// ===== 2. Создаем задачи =====
const demoTasks = [
  new ParkingTask({
    taskId: 'T-001',
    userId: 'U-1',
    parkingId: 'A',
    type: 'booking',
    estimatedLoad: 4,
    startTime: '10:00',
    endTime: '12:00'
  }),
  new ParkingTask({
    taskId: 'T-002',
    userId: 'U-2',
    parkingId: 'A',
    type: 'extend',
    estimatedLoad: 3,
    startTime: '11:30',
    endTime: '13:00'
  }),
  new ParkingTask({
    taskId: 'T-003',
    userId: 'U-3',
    parkingId: 'A',
    type: 'search',
    estimatedLoad: 2
  }),
  new ParkingTask({
    taskId: 'T-004',
    userId: 'U-4',
    parkingId: 'B',
    type: 'booking',
    estimatedLoad: 1
  }),
  new ParkingTask({
    taskId: 'T-005',
    userId: 'U-5',
    parkingId: 'C',
    type: 'booking',
    estimatedLoad: 1
  }),
  new ParkingTask({
    taskId: 'T-006',
    userId: 'U-6',
    parkingId: 'D',
    type: 'search',
    estimatedLoad: 1
  })
];

// ===== 3. Намеренно перегружаем одну ветку =====
parkingA.addTask(demoTasks[0]);
parkingA.addTask(demoTasks[1]);
parkingA.addTask(demoTasks[2]);

parkingB.addTask(demoTasks[3]);
parkingC.addTask(demoTasks[4]);
parkingD.addTask(demoTasks[5]);

// Добавим чуть больше метрик, чтобы нагрузка выглядела реалистично
parkingA.localMetrics.avgResponseTime = 12;
parkingA.localMetrics.dbOperations = 7;

parkingB.localMetrics.avgResponseTime = 3;
parkingB.localMetrics.dbOperations = 2;

parkingC.localMetrics.avgResponseTime = 2;
parkingC.localMetrics.dbOperations = 1;

parkingD.localMetrics.avgResponseTime = 1;
parkingD.localMetrics.dbOperations = 1;

// ===== 4. Список всех узлов =====
const allNodes = [
  coordinatorNode,
  regionCenter,
  regionStation,
  parkingA,
  parkingB,
  parkingC,
  parkingD
];

// ===== 5. Волновой сбор информации =====
const waveResultBefore = collectWaveFromTree(coordinatorNode);
printTreeSnapshot(waveResultBefore);

// ===== 6. Координатор анализирует дерево =====
const coordinator = new CentralCoordinator(coordinatorNode);
coordinator.saveSnapshot(waveResultBefore.snapshot);

const operations = coordinator.balanceTree(allNodes);

console.log('\n=== ОПЕРАЦИИ БАЛАНСИРОВКИ ===');
if (operations.length === 0) {
  console.log('Балансировка не потребовалась.');
} else {
  operations.forEach((op, index) => {
    console.log(
      `${index + 1}) Перенос задач ${op.movedTaskIds.join(', ')} ` +
      `из ${op.from} в ${op.to}`
    );
  });
}

// ===== 7. Повторный волновой обход после балансировки =====
const waveResultAfter = collectWaveFromTree(coordinatorNode);
printTreeSnapshot(waveResultAfter);