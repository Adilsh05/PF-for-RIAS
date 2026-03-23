// demoLab11_13.js
//Файл демонстрирует работу фазового алгоритма на примере распределенной системы бронирования парковок. Локально перегруженные узлы перераспределяют задачи без участия центрального координатора.
const { ParkingOperation, DecentralizedNode } = require('./phaseModels');
const { runPhaseAlgorithm, printPhaseHistory } = require('./phaseAlgorithm');

// ===== 1. Создаем узлы =====
const bookingNode = new DecentralizedNode('BOOKING-NODE', 'booking-service');
const searchNode = new DecentralizedNode('SEARCH-NODE', 'search-service');
const analyticsNode = new DecentralizedNode('ANALYTICS-NODE', 'analytics-service');
const notificationNode = new DecentralizedNode('NOTIFICATION-NODE', 'notification-service');
const parkingZoneA = new DecentralizedNode('PARKING-ZONE-A', 'parking-zone');
const parkingZoneB = new DecentralizedNode('PARKING-ZONE-B', 'parking-zone');

// ===== 2. Формируем децентрализованную сеть соседей =====
bookingNode.connect(searchNode);
bookingNode.connect(notificationNode);
bookingNode.connect(parkingZoneA);

searchNode.connect(analyticsNode);
searchNode.connect(parkingZoneA);

analyticsNode.connect(notificationNode);
analyticsNode.connect(parkingZoneB);

notificationNode.connect(parkingZoneB);
parkingZoneA.connect(parkingZoneB);

// ===== 3. Создаем операции =====
const operations = [
  new ParkingOperation({
    operationId: 'OP-301',
    userId: 'U-21',
    parkingId: 'A-10',
    type: 'booking',
    estimatedLoad: 4,
    payload: { startTime: '08:00', endTime: '10:00' }
  }),
  new ParkingOperation({
    operationId: 'OP-302',
    userId: 'U-22',
    parkingId: 'A-10',
    type: 'extend',
    estimatedLoad: 3,
    payload: { oldEndTime: '10:00', newEndTime: '10:30' }
  }),
  new ParkingOperation({
    operationId: 'OP-303',
    userId: 'U-23',
    parkingId: null,
    type: 'search',
    estimatedLoad: 2,
    payload: { radius: 2000 }
  }),
  new ParkingOperation({
    operationId: 'OP-304',
    userId: 'U-24',
    parkingId: 'B-03',
    type: 'analytics',
    estimatedLoad: 1
  }),
  new ParkingOperation({
    operationId: 'OP-305',
    userId: 'U-25',
    parkingId: 'B-03',
    type: 'notification',
    estimatedLoad: 1
  }),
  new ParkingOperation({
    operationId: 'OP-306',
    userId: 'U-26',
    parkingId: 'A-22',
    type: 'booking',
    estimatedLoad: 3
  })
];

// ===== 4. Имитируем локальную перегрузку =====
bookingNode.addTask(operations[0]);
bookingNode.addTask(operations[1]);
bookingNode.addTask(operations[5]);

searchNode.addTask(operations[2]);
analyticsNode.addTask(operations[3]);
notificationNode.addTask(operations[4]);

bookingNode.metrics.avgResponseTime = 14;
bookingNode.metrics.dbOperations = 8;
bookingNode.metrics.localQueue = 6;

searchNode.metrics.avgResponseTime = 4;
searchNode.metrics.dbOperations = 2;
searchNode.metrics.localQueue = 2;

analyticsNode.metrics.avgResponseTime = 2;
analyticsNode.metrics.dbOperations = 1;
analyticsNode.metrics.localQueue = 1;

notificationNode.metrics.avgResponseTime = 1;
notificationNode.metrics.dbOperations = 1;
notificationNode.metrics.localQueue = 1;

parkingZoneA.metrics.avgResponseTime = 1;
parkingZoneA.metrics.dbOperations = 1;
parkingZoneA.metrics.localQueue = 0;

parkingZoneB.metrics.avgResponseTime = 1;
parkingZoneB.metrics.dbOperations = 1;
parkingZoneB.metrics.localQueue = 0;

// ===== 5. Собираем все узлы =====
const allNodes = [
  bookingNode,
  searchNode,
  analyticsNode,
  notificationNode,
  parkingZoneA,
  parkingZoneB
];

// ===== 6. Запускаем фазовый алгоритм =====
const history = runPhaseAlgorithm(allNodes, 4);
printPhaseHistory(history);