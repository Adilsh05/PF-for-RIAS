// /app/screens/HistoryScreen.js
import React, { useEffect, useState } from 'react';
import { View, FlatList, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import Header from '../components/Header';
import { auth, db } from '../services/firebaseConfig';
import { collection, query, where, getDocs, deleteDoc, doc, updateDoc, getDoc } from 'firebase/firestore';
import { formatTimestamp } from '../utils/helpers';

export default function HistoryScreen() {
  const [bookings, setBookings] = useState([]);

  const fetchBookings = async () => {
    try {
      const userId = auth.currentUser?.uid;
      const q = query(collection(db, 'bookings'), where('userId', '==', userId));
      const snapshot = await getDocs(q);
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBookings(list);
    } catch (e) {
      console.error('Ошибка загрузки истории:', e);
    }
  };

  const handleDelete = async (bookingId, parkingId) => {
    try {
      // Удаление брони
      await deleteDoc(doc(db, 'bookings', bookingId));

      // Пополнение парковки
      const parkingRef = doc(db, 'parkings', parkingId);
      const snap = await getDoc(parkingRef);
      if (snap.exists()) {
        const data = snap.data();
        const updated = (data.available || 0) + 1;
        await updateDoc(parkingRef, { available: updated });
      }

      fetchBookings();
      Alert.alert('Успешно', 'Бронирование отменено');
    } catch (e) {
      console.error('Ошибка удаления:', e);
      Alert.alert('Ошибка', 'Не удалось отменить бронирование');
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <Text style={styles.title}>ID Парковки: {item.parkingId}</Text>
      <Text>Номер авто: {item.licensePlate}</Text>
      <Text>Начало: {item.startTime}</Text>
      <Text>Окончание: {item.endTime || 'ещё не завершено'}</Text>
      {item.price != null && <Text>Стоимость: {item.price} ₽</Text>}
      <Text>Создано: {formatTimestamp(item.createdAt)}</Text>

      <TouchableOpacity onPress={() => handleDelete(item.id, item.parkingId)}>
        <Text style={styles.deleteText}>❌ Отменить бронирование</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Header title="История бронирований" />
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={styles.empty}>Бронирований пока нет</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  item: { backgroundColor: '#e3f2fd', padding: 15, borderRadius: 10, marginBottom: 10 },
  title: { fontWeight: 'bold' },
  empty: { textAlign: 'center', marginTop: 50, color: 'gray' },
  deleteText: { color: 'red', marginTop: 10 },
});
