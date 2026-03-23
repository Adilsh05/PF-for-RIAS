// /app/screens/BookingScreen.js
import React, { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Alert,
  PermissionsAndroid,
  Platform
} from 'react-native';
import Header from '../components/Header';
import AnimatedButton from '../components/AnimatedButton';
import PushNotification from 'react-native-push-notification';
import { auth, db } from '../services/firebaseConfig';
import { doc, getDoc, updateDoc, addDoc, collection } from 'firebase/firestore';


// Создаем канал уведомлений
PushNotification.createChannel(
  {
    channelId: "booking-reminders",
    channelName: "Напоминания о парковке",
    channelDescription: "Уведомления о конце бронирования",
    playSound: true,
    soundName: "default",
    importance: 4,
    vibrate: true,
  },
  (created) => console.log(`Канал уведомлений создан: ${created}`)
);

// Продление брони
PushNotification.configure({
  onNotification: async function (notification) {
    if (notification.action === 'Продлить' && notification.data) {
      const { bookingId, oldEndTime } = notification.data;
      try {
        const end = new Date(oldEndTime);
        end.setMinutes(end.getMinutes() + 30);
        const newEnd = end.toTimeString().slice(0, 5); // формат HH:MM

        const ref = doc(db, 'bookings', bookingId);
        await updateDoc(ref, { endTime: newEnd });

        PushNotification.localNotification({
          channelId: "booking-reminders",
          title: "Бронь продлена",
          message: `Парковка продлена до ${newEnd}`,
        });
      } catch (e) {
        console.error("❌ Ошибка продления:", e);
      }
    }
  },
  requestPermissions: Platform.OS === 'ios',
});


// Вспомогательная функция для генерации последовательности чисел
const generateNumbers = (start, end) => {
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
};


const ExpandableTimePicker = ({ initialTime = "18:00", onTimeChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hour, setHour] = useState("18");
  const [minute, setMinute] = useState("00");

  // Инициализируем выбранное время, если оно передано через initialTime
  useEffect(() => {
    if (initialTime && initialTime.includes(':')) {
      const parts = initialTime.split(':');
      setHour(parts[0]);
      setMinute(parts[1]);
    }
  }, [initialTime]);

  const handleDone = () => {
    const timeString = `${hour}:${minute}`;
    onTimeChange(timeString);
    setIsOpen(false);
  };

  return (
    <View style={pickerStyles.container}>
      {!isOpen ? (
        <TouchableOpacity 
          onPress={() => setIsOpen(true)} 
          style={pickerStyles.display}
        >
          <Text style={pickerStyles.displayText}>{`${hour}:${minute}`}</Text>
        </TouchableOpacity>
      ) : (
        <View style={pickerStyles.expanded}>
          <View style={pickerStyles.pickerRow}>
            <ScrollView 
              style={pickerStyles.column} 
              showsVerticalScrollIndicator={false}
            >
              {generateNumbers(0, 23).map(num => {
                const numStr = num.toString().padStart(2, '0');
                return (
                  <TouchableOpacity 
                    key={num} 
                    onPress={() => setHour(numStr)} 
                    style={pickerStyles.option}
                  >
                    <Text 
                      style={[
                        pickerStyles.optionText, 
                        hour === numStr && pickerStyles.selectedOption
                      ]}
                    >
                      {numStr}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <Text style={pickerStyles.separator}>:</Text>
            <ScrollView 
              style={pickerStyles.column} 
              showsVerticalScrollIndicator={false}
            >
              {generateNumbers(0, 59).map(num => {
                const numStr = num.toString().padStart(2, '0');
                return (
                  <TouchableOpacity 
                    key={num} 
                    onPress={() => setMinute(numStr)} 
                    style={pickerStyles.option}
                  >
                    <Text 
                      style={[
                        pickerStyles.optionText, 
                        minute === numStr && pickerStyles.selectedOption
                      ]}
                    >
                      {numStr}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
          <TouchableOpacity 
            onPress={handleDone} 
            style={pickerStyles.doneButton}
          >
            <Text style={pickerStyles.doneButtonText}>Готово</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};


export default function BookingScreen({ route, navigation }) {
  const { parkingId: passedId } = route.params || {};
  const [licensePlate, setLicensePlate] = useState('');
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('18:00');
  const [parkingId, setParkingId] = useState(passedId || '');
  const [pricePerHour, setPricePerHour] = useState(null);
  const [available, setAvailable] = useState(null);


//Разрешение на отправку уведомлений > Андроид 14
  useEffect(() => {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS)
        .then(result => {
          if (result === PermissionsAndroid.RESULTS.GRANTED) {
            console.log('🔔 Разрешение на уведомления предоставлено');
          } else {
            console.log('🚫 Разрешение на уведомления отклонено');
          }
        })
        .catch(console.warn);
    }
  }, []);

  useEffect(() => {
    if (parkingId) {
      checkAvailability(parkingId);
    }
  }, [parkingId]);

  const checkAvailability = async (id) => {
    try {
      const ref = doc(db, 'parkings', id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        if (data.available <= 0) {
          Alert.alert('Недоступна', 'На этой парковке нет свободных мест');
          navigation.navigate('Main');
        } else {
          setPricePerHour(data.pricePerHour);
          setAvailable(data.available);
        }
      } else {
        Alert.alert('Ошибка', 'Парковка не найдена');
      }
    } catch (e) {
      console.error('Ошибка получения парковки:', e);
      Alert.alert('Ошибка', 'Не удалось загрузить данные парковки');
    }
  };

  const handleBooking = async () => {
    // Проверка обязательных полей
    if (!licensePlate.trim() || !startTime.trim() || !parkingId.trim()) {
      Alert.alert('Ошибка', 'Заполните все обязательные поля');
      return;
    }

    const userId = auth.currentUser?.uid;
    if (!userId) {
      Alert.alert('Ошибка', 'Пользователь не авторизован');
      return;
    }

    const createdAt = new Date();
    let finalPrice = null;
    let costMessage = 'Оплата после выезда';

    // Если указано время окончания и цена за час известна, рассчитываем стоимость брони
    if (endTime.trim() && pricePerHour) {
      const startDate = new Date(`1970-01-01T${startTime}:00`);
      const endDate = new Date(`1970-01-01T${endTime}:00`);
      const hours = Math.max(1, Math.ceil((endDate - startDate) / 3600000));
      finalPrice = hours * pricePerHour;
      costMessage = `Стоимость: ${finalPrice} ₽`;
    }

    const bookingData = {
      userId,
      parkingId,
      licensePlate,
      startTime,
      endTime: endTime.trim() || null,
      price: finalPrice,
      createdAt: createdAt.toISOString(),
    };

    try {
        // Сохраняем бронь в Firestore
        const docRef = await addDoc(collection(db, 'bookings'), bookingData);
        const bookingId = docRef.id;

        // Обновляем количество мест
        if (available > 0) {
          const ref = doc(db, 'parkings', parkingId);
          await updateDoc(ref, { available: available - 1 });
        }

        // Уведомление за 15 минут до конца
        if (endTime.trim()) {
          const now = new Date();
          const [h, m] = endTime.split(':');
          const endDateTime = new Date(now);
          endDateTime.setHours(+h, +m, 0);
          if (endDateTime < now) endDateTime.setDate(endDateTime.getDate() + 1);

          const notify15 = new Date(endDateTime);
          notify15.setMinutes(notify15.getMinutes() - 15);

          if (notify15 > now) {
            PushNotification.localNotificationSchedule({
              channelId: "booking-reminders",
              title: "Напоминание",
              message: `До конца бронирования осталось 15 минут (${endTime})`,
              date: notify15,
              allowWhileIdle: true,
            });
          }

          // Уведомление за 5 минут с кнопкой "Продлить"
          const notifyExtend = new Date(endDateTime);
          notifyExtend.setMinutes(endDateTime.getMinutes() - 5);

          if (notifyExtend > now) {
            PushNotification.localNotificationSchedule({
              channelId: "booking-reminders",
              title: "Продлить бронь?",
              message: "Продлить парковку ещё на 30 минут?",
              date: notifyExtend,
              allowWhileIdle: true,
              actions: ['Продлить'],
              data: {
                bookingId,
                oldEndTime: endDateTime.toISOString(),
                price: finalPrice,
                parkingId,
              },
            });
          }
        }
      Alert.alert('Успешно', `Место забронировано. ${costMessage}`);
      navigation.navigate('Main');
    } catch (err) {
      console.error('Ошибка бронирования:', err);
      Alert.alert('Ошибка', 'Не удалось сохранить бронь');
    }
  };

  return (
    <View style={styles.container}>
      <Header title="Бронирование" />
      <Text style={styles.label}>Номер автомобиля</Text>
      <TextInput
        style={styles.input}
        value={licensePlate}
        onChangeText={(text) => setLicensePlate(text.toUpperCase())}
        placeholder="А123БВ82"
      />
      <Text style={styles.label}>ID парковки</Text>
      <TextInput
        style={styles.input}
        value={parkingId}
        onChangeText={setParkingId}
        onBlur={() => checkAvailability(parkingId)}
        placeholder="Введите ID"
      />
      <Text style={styles.label}>Время начала</Text>
      <ExpandableTimePicker initialTime={startTime} onTimeChange={setStartTime} />
      <Text style={styles.label}>Время окончания (необязательно)</Text>
      <ExpandableTimePicker initialTime={endTime} onTimeChange={setEndTime} />
      <AnimatedButton title="Забронировать" onPress={handleBooking} />
      <AnimatedButton title="Назад" onPress={() => navigation.goBack()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  input: { 
    borderWidth: 1, 
    borderColor: '#ccc', 
    borderRadius: 10, 
    padding: 10, 
    marginBottom: 15, 
    backgroundColor: '#fff' 
  },
  label: { fontSize: 14, marginBottom: 5, color: '#333' },
});

const pickerStyles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 15,
  },
  display: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    backgroundColor: '#fff',
  },
  displayText: {
    fontSize: 18,
    textAlign: 'center',
  },
  expanded: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 10,
    backgroundColor: '#fff',
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 150,
  },
  column: {
    flex: 1,
  },
  separator: {
    fontSize: 24,
    marginHorizontal: 10,
  },
  option: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  optionText: {
    fontSize: 18,
    color: '#333',
  },
  selectedOption: {
    fontWeight: 'bold',
    color: 'green',
  },
  doneButton: {
    marginTop: 10,
    backgroundColor: 'green',
    paddingVertical: 8,
    borderRadius: 5,
    alignItems: 'center',
  },
  doneButtonText: {
    color: '#fff',
    fontSize: 16,
  },
});


