// demoLab7_10.js
//Файл демонстрирует работу алгоритма на примере системы бронирования парковок: создается сеть узлов, выполняется обмен сообщениями через очереди, собирается информация о нагрузке и выполняется централизованное перераспределение задач.
const { ParkingJob, QueueNode, FinnCoordinator } = require('./queueModels');
const { runFinnWave, printFinnResult } = require('./finnAlgorithm');

// ===== 1. Создаем узлы =====
const coordinatorNode = new QueueNode('COORDINATOR', 'coordinator');
const searchNode = new QueueNode('SEARCH-NODE', 'search-service');
const bookingNode = new QueueNode('BOOKING-NODE', 'booking-service');
const analyticsNode = new QueueNode('ANALYTICS-NODE', 'analytics-service');
const notificationNode = new QueueNode('NOTIFICATION-NODE', 'notification-service');
const parkingNodeA = new QueueNode('PARKING-NODE-A', 'parking-zone');
const parkingNodeB = new QueueNode('PARKING-NODE-B', 'parking-zone');

// ===== 2. Соединяем узлы как сеть обмена сообщениями =====
coordinatorNode.connect(searchNode);
coordinatorNode.connect(bookingNode);

searchNode.connect(analyticsNode);
searchNode.connect(parkingNodeA);

bookingNode.connect(notificationNode);
bookingNode.connect(parkingNodeA);
bookingNode.connect(parkingNodeB);

analyticsNode.connect(notificationNode);
notificationNode.connect(parkingNodeB);

// ===== 3. Создаем задачи =====
const jobs = [
  new ParkingJob({
    jobId: 'J-201',
    userId: 'U-11',
    parkingId: 'A-12',
    type: 'booking',
    estimatedLoad: 4,
    payload: { startTime: '12:00', endTime: '14:00' }
  }),
  new ParkingJob({
    jobId: 'J-202',
    userId: 'U-12',
    parkingId: 'A-12',
    type: 'extend',
    estimatedLoad: 3,
    payload: { oldEndTime: '14:00', newEndTime: '14:30' }
  }),
  new ParkingJob({
    jobId: 'J-203',
    userId: 'U-13',
    parkingId: null,
    type: 'search',
    estimatedLoad: 2,
    payload: { latitude: 44.95, longitude: 34.11 }
  }),
  new ParkingJob({
    jobId: 'J-204',
    userId: 'U-14',
    parkingId: 'B-07',
    type: 'analytics',
    estimatedLoad: 1
  }),
  new ParkingJob({
    jobId: 'J-205',
    userId: 'U-15',
    parkingId: 'B-07',
    type: 'notification',
    estimatedLoad: 1
  }),
  new ParkingJob({
    jobId: 'J-206',
    userId: 'U-16',
    parkingId: 'A-21',
    type: 'booking',
    estimatedLoad: 3
  })
];

// ===== 4. Имитируем нагрузку =====
bookingNode.addTask(jobs[0]);
bookingNode.addTask(jobs[1]);
bookingNode.addTask(jobs[5]);

searchNode.addTask(jobs[2]);
analyticsNode.addTask(jobs[3]);
notificationNode.addTask(jobs[4]);

bookingNode.metrics.avgResponseTime = 15;
bookingNode.metrics.dbOperations = 9;
bookingNode.metrics.queuePressure = 6;

searchNode.metrics.avgResponseTime = 4;
searchNode.metrics.dbOperations = 3;
searchNode.metrics.queuePressure = 2;

analyticsNode.metrics.avgResponseTime = 2;
analyticsNode.metrics.dbOperations = 2;
analyticsNode.metrics.queuePressure = 1;

notificationNode.metrics.avgResponseTime = 1;
notificationNode.metrics.dbOperations = 1;
notificationNode.metrics.queuePressure = 1;

parkingNodeA.metrics.avgResponseTime = 1;
parkingNodeB.metrics.avgResponseTime = 1;

// ===== 5. Собираем узлы =====
const allNodes = [
  coordinatorNode,
  searchNode,
  bookingNode,
  analyticsNode,
  notificationNode,
  parkingNodeA,
  parkingNodeB
];

// ===== 6. Запускаем алгоритм Финна =====
const finnBefore = runFinnWave(coordinatorNode);
printFinnResult(finnBefore);

// ===== 7. Координатор выполняет централизованную балансировку =====
const coordinator = new FinnCoordinator();
coordinator.saveSnapshot(finnBefore.snapshot);

const operations = coordinator.rebalance(allNodes);

console.log('\n=== ОПЕРАЦИИ БАЛАНСИРОВКИ ===');
if (operations.length === 0) {
  console.log('Перенос задач не потребовался.');
} else {
  operations.forEach((op, index) => {
    console.log(
      `${index + 1}) Задачи ${op.movedJobIds.join(', ')} перенесены из ${op.from} в ${op.to}`
    );
  });
}

// ===== 8. Повторный запуск после перераспределения =====
const finnAfter = runFinnWave(coordinatorNode);
printFinnResult(finnAfter);