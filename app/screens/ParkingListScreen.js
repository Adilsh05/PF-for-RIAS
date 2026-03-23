// /app/screens/ParkingListScreen.js
/*import React from 'react';
import { View, FlatList, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Header from '../components/Header';
import { parkings } from '../utils/parkings';

export default function ParkingListScreen({ navigation }) {
  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.item} onPress={() => navigation.navigate('Booking', { parkingId: item.id })}>
      <Text style={styles.title}>Парковка ID: {item.id}</Text>
      <Text>Свободно: {item.available} мест</Text>
      <Text>Цена: {item.pricePerHour} ₽/час</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Header title="Парковки" />
      <FlatList
        data={parkings}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={styles.empty}>Нет доступных парковок</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  item: { backgroundColor: '#f8f8f8', padding: 16, borderRadius: 10, marginBottom: 10, elevation: 2 },
  title: { fontWeight: 'bold', fontSize: 16 },
  empty: { textAlign: 'center', marginTop: 20, color: 'gray' },
});
*/
import React, { useEffect, useState } from 'react';
import { View, FlatList, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import Header from '../components/Header';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';

export default function ParkingListScreen({ navigation }) {
  const [parkings, setParkings] = useState([]);

  const fetchParkings = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'parkings'));
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setParkings(data);
    } catch (e) {
      console.error('Ошибка загрузки парковок:', e);
      Alert.alert('Ошибка', 'Не удалось загрузить список парковок');
    }
  };

  useEffect(() => {
    fetchParkings();
  }, []);

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.item} onPress={() => navigation.navigate('Booking', { parkingId: item.id })}>
      <Text style={styles.title}>Парковка ID: {item.id}</Text>
      <Text>Свободно: {item.available} мест</Text>
      <Text>Цена: {item.pricePerHour} ₽/час</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Header title="Парковки" />
      <FlatList
        data={parkings}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={styles.empty}>Нет доступных парковок</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  item: {
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
  },
  title: { fontWeight: 'bold', fontSize: 16 },
  empty: { textAlign: 'center', marginTop: 20, color: 'gray' },
});
