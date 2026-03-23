import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { auth, db } from '../services/firebaseConfig';
import { collection, query, where, onSnapshot } from 'firebase/firestore';

const ActiveBookingTimer = () => {
  const [activeBooking, setActiveBooking] = useState(null);
  const [countdown, setCountdown] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  // Подписка в режиме реального времени на изменения бронирований текущего пользователя
  useEffect(() => {
    if (!auth.currentUser) return () => {};
    const userId = auth.currentUser.uid;
    const q = query(
      collection(db, 'bookings'),
      where('userId', '==', userId)
    );

    const unsubscribe = onSnapshot(q, snapshot => {
      const bookings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const now = new Date();
      // Предполагаем, что в booking.endTime хранится время в формате "HH:MM"
      const active = bookings.find(booking => {
        if (!booking.endTime) return false;
        const [h, m] = booking.endTime.split(':');
        const endDateTime = new Date(now);
        endDateTime.setHours(+h, +m, 0);
        // Если время уже прошло сегодня, берём следующий день
        if (endDateTime < now) {
          endDateTime.setDate(endDateTime.getDate() + 1);
        }
        return endDateTime > now;
      });
      console.log("Обновленная активная бронь:", active);
      setActiveBooking(active);
    }, error => {
      console.error("Ошибка подписки на бронирования:", error);
    });
    
    return () => unsubscribe();
  }, []);

  // Таймер обновляется каждую секунду и обновляет оставшееся время
  useEffect(() => {
    const timer = setInterval(() => {
      if (!activeBooking) return; // Если бронь не получена или удалена
      const now = new Date();
      const [h, m] = activeBooking.endTime.split(':');
      const endDateTime = new Date(now);
      endDateTime.setHours(+h, +m, 0);
      if (endDateTime < now) {
        endDateTime.setDate(endDateTime.getDate() + 1);
      }
      const diff = endDateTime - now;
      if (diff <= 0) {
        setCountdown('Время истекло');
      } else {
        const seconds = Math.floor((diff / 1000) % 60);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const hours = Math.floor(diff / (1000 * 60 * 60));
        setCountdown(`${hours} ч ${minutes} м ${seconds} с`);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [activeBooking]);

  // Если активной брони нет, не отображаем таймер
  if (!activeBooking) return null;

  return (
    <View style={styles.container}>
      {/* Иконка-таймер, отображаемая в левом верхнем углу */}
      <TouchableOpacity
        style={styles.iconContainer}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.iconText}>⏱️</Text>
      </TouchableOpacity>
      {/* Модальное окно с оставшимся временем */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={() => setModalVisible(false)}
          activeOpacity={1}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>До конца брони:</Text>
            <Text style={styles.modalCountdown}>{countdown}</Text>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 10,
    left: 10,
    zIndex: 1000,
  },
  iconContainer: {
    backgroundColor: 'blue',
    width: 40,
    height: 50,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 18,
    color: 'white',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    marginTop: 50,
    marginLeft: 10,
  },
  modalTitle: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  modalCountdown: {
    fontSize: 16,
  },
});

export default ActiveBookingTimer;
