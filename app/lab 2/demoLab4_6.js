// demoLab4_6.js
//Файл демонстрирует работу алгоритма на примере парковочной системы: создается ориентированная топология сервисов, инициируется волна сбора информации, после чего центральный координатор перераспределяет часть задач между узлами.
const { ParkingRequest, GraphNode, GraphCoordinator } = require('./graphModels');
const { runEchoWave, printEchoResult } = require('./echoAlgorithm');

// ===== 1. Создаем узлы ориентированного графа =====
const coordinatorService = new GraphNode('COORD-SERVICE', 'coordinator');
const searchService = new GraphNode('SEARCH-SERVICE', 'search-service');
const bookingService = new GraphNode('BOOKING-SERVICE', 'booking-service');
const analyticsService = new GraphNode('ANALYTICS-SERVICE', 'analytics-service');
const notificationService = new GraphNode('NOTIFICATION-SERVICE', 'notification-service');
const firebaseGateway = new GraphNode('FIREBASE-GATEWAY', 'data-gateway');
const parkingZoneA = new GraphNode('PARKING-ZONE-A', 'parking-zone');
const parkingZoneB = new GraphNode('PARKING-ZONE-B', 'parking-zone');

// ===== 2. Формируем произвольную ориентированную топологию =====
coordinatorService.connectTo(searchService);
coordinatorService.connectTo(bookingService);

searchService.connectTo(firebaseGateway);
searchService.connectTo(analyticsService);

bookingService.connectTo(firebaseGateway);
bookingService.connectTo(notificationService);
bookingService.connectTo(parkingZoneA);

analyticsService.connectTo(notificationService);
analyticsService.connectTo(parkingZoneB);

firebaseGateway.connectTo(parkingZoneA);
firebaseGateway.connectTo(parkingZoneB);

notificationService.connectTo(parkingZoneB);

// ===== 3. Создаем входящие запросы =====
const requests = [
  new ParkingRequest({
    requestId: 'R-101',
    userId: 'U-01',
    parkingId: 'A-01',
    type: 'booking',
    estimatedLoad: 4,
    payload: { startTime: '09:00', endTime: '11:00' }
  }),
  new ParkingRequest({
    requestId: 'R-102',
    userId: 'U-02',
    parkingId: 'A-01',
    type: 'booking',
    estimatedLoad: 3,
    payload: { startTime: '10:00', endTime: '12:00' }
  }),
  new ParkingRequest({
    requestId: 'R-103',
    userId: 'U-03',
    parkingId: null,
    type: 'search',
    estimatedLoad: 2,
    payload: { radius: 1500 }
  }),
  new ParkingRequest({
    requestId: 'R-104',
    userId: 'U-04',
    parkingId: 'B-02',
    type: 'analytics',
    estimatedLoad: 1
  }),
  new ParkingRequest({
    requestId: 'R-105',
    userId: 'U-05',
    parkingId: 'A-03',
    type: 'notification',
    estimatedLoad: 1
  }),
  new ParkingRequest({
    requestId: 'R-106',
    userId: 'U-06',
    parkingId: 'B-01',
    type: 'extend',
    estimatedLoad: 2
  })
];

// ===== 4. Имитируем перегрузку некоторых узлов =====
bookingService.addTask(requests[0]);
bookingService.addTask(requests[1]);
bookingService.addTask(requests[5]);

searchService.addTask(requests[2]);
analyticsService.addTask(requests[3]);
notificationService.addTask(requests[4]);

bookingService.metrics.avgResponseTime = 14;
bookingService.metrics.dbOperations = 8;
bookingService.metrics.errorRate = 0.08;

searchService.metrics.avgResponseTime = 4;
searchService.metrics.dbOperations = 3;

analyticsService.metrics.avgResponseTime = 2;
analyticsService.metrics.dbOperations = 2;

notificationService.metrics.avgResponseTime = 1;
notificationService.metrics.dbOperations = 1;

firebaseGateway.metrics.avgResponseTime = 2;
firebaseGateway.metrics.dbOperations = 1;

parkingZoneA.metrics.avgResponseTime = 1;
parkingZoneB.metrics.avgResponseTime = 1;

// ===== 5. Собираем все узлы =====
const allNodes = [
  coordinatorService,
  searchService,
  bookingService,
  analyticsService,
  notificationService,
  firebaseGateway,
  parkingZoneA,
  parkingZoneB
];

// ===== 6. Запускаем алгоритм Эхо =====
const echoBefore = runEchoWave(coordinatorService);
printEchoResult(echoBefore);

// ===== 7. Координатор анализирует снимок и балансирует нагрузку =====
const coordinator = new GraphCoordinator();
coordinator.saveSnapshot(echoBefore.snapshot);

const rebalanceOperations = coordinator.rebalance(allNodes);

console.log('\n=== ОПЕРАЦИИ ЦЕНТРАЛИЗОВАННОЙ БАЛАНСИРОВКИ ===');
if (rebalanceOperations.length === 0) {
  console.log('Перераспределение задач не потребовалось.');
} else {
  rebalanceOperations.forEach((op, index) => {
    console.log(
      `${index + 1}) Запросы ${op.movedRequestIds.join(', ')} перенесены из ${op.from} в ${op.to}`
    );
  });
}

// ===== 8. Повторный запуск Эхо после балансировки =====
const echoAfter = runEchoWave(coordinatorService);
printEchoResult(echoAfter);