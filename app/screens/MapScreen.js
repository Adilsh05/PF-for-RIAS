// /app/screens/MapScreen.js
/*import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Alert } from 'react-native';
import MapViewYandex from '../components/MapViewYandex';
import { getCurrentLocation } from '../services/location';
import { parkings as localParkings } from '../utils/parkings';

export default function MapScreen({ navigation }) {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [parkingMarkers, setParkingMarkers] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      let loc = { latitude: 44.9572, longitude: 34.1108 }; // Симферополь

      try {
        const result = await getCurrentLocation();
        if (result) loc = result;
      } catch (error) {
        console.warn('Не удалось получить локацию, используем по умолчанию', error);
      }

      setLocation(loc);

      // Используем только локальные данные
      const markers = localParkings.map(p => ({
        ...p,
        onPress: () => {
          if (p.available > 0) {
            navigation.navigate('Booking', { parkingId: p.id });
          } else {
            Alert.alert('Парковка недоступна', 'Свободных мест нет');
          }
        }
      }));

      setParkingMarkers(markers);
      setLoading(false);
    };

    fetchData();
  }, []);

  if (loading || !location) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <MapViewYandex location={location} markers={parkingMarkers} />
    </View>
  );
}
*/
import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Alert } from 'react-native';
import MapViewYandex from '../components/MapViewYandex';
import { getCurrentLocation } from '../services/location';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebaseConfig'; // подключение Firestore

export default function MapScreen({ navigation }) {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [parkingMarkers, setParkingMarkers] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      let loc = { latitude: 44.9572, longitude: 34.1108 }; // значение по умолчанию

      try {
        const result = await getCurrentLocation();
        if (result) loc = result;
      } catch (error) {
        console.warn('Ошибка получения локации, используется по умолчанию', error);
      }

      setLocation(loc);

      try {
        const snapshot = await getDocs(collection(db, 'parkings'));
        const markers = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            latitude: data.latitude,
            longitude: data.longitude,
            available: data.available,
            pricePerHour: data.pricePerHour,
            onPress: () => {
              if (data.available > 0) {
                navigation.navigate('Booking', { parkingId: doc.id });
              } else {
                Alert.alert('Парковка недоступна', 'Свободных мест нет');
              }
            }
          };
        });

        setParkingMarkers(markers);
      } catch (error) {
        Alert.alert('Ошибка загрузки', error.message);
        console.error('Ошибка Firestore:', error);
      }

      setLoading(false);
    };

    fetchData();
  }, []);

  if (loading || !location) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <MapViewYandex location={location} markers={parkingMarkers} />
    </View>
  );
}



