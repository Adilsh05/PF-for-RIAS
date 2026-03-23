// /app/screens/ProfileScreen.js
import React, { useEffect, useState } from 'react';
import { View, Text, Button, Alert, StyleSheet, Image, TouchableOpacity, Linking } from 'react-native';
import Header from '../components/Header';
import Icon from 'react-native-vector-icons/Ionicons';
import { signOut, deleteUser } from 'firebase/auth';
import { auth } from '../services/firebaseConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [bookingCount, setBookingCount] = useState(0);

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      setEmail(user.email);
      loadBookingCount(user.uid);
    }
  }, []);

  const loadBookingCount = async (uid) => {
    const data = await AsyncStorage.getItem('bookings');
    const all = data ? JSON.parse(data) : [];
    const userBookings = all.filter(b => b.userId === uid);
    setBookingCount(userBookings.length);
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigation.replace('Login');
  };

  const handleDeleteAccount = async () => {
    Alert.alert('Подтвердите', 'Удалить аккаунт?', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteUser(auth.currentUser);
            navigation.replace('Register');
          } catch (e) {
            Alert.alert('Ошибка', 'Удаление не удалось');
          }
        },
      },
    ]);
  };

  // Функция для перехода на экран "Помощь"
  const navigateToHelp = () => {
    navigation.navigate('Help');
  };

  return (
    <View style={styles.container}>
      {/* Оборачиваем Header в контейнер, в котором позиционируем кнопку помощи */}
      <View style={styles.headerContainer}>
        <Header title="Профиль" />
        <TouchableOpacity style={styles.helpButton} onPress={navigateToHelp}>
          <Icon name="help-circle-outline" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.avatarContainer}>
        <Image source={require('../../assets/avatar.png')} style={styles.avatar} />
      </View>
      <Text style={styles.email}>Email: {email}</Text>
      <Text style={styles.routes}>Бронирований: {bookingCount}</Text>
      <View style={styles.buttons}>
        <Button title="Выйти" onPress={handleLogout} color="#f44336" />
        <View style={{ marginVertical: 10 }} />
        <Button title="Удалить аккаунт" onPress={handleDeleteAccount} color="#b71c1c" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, alignItems: 'center' },
  headerContainer: {
    alignSelf: 'stretch',
    position: 'relative',
    // Если Header занимает примерно 60 пикселей по высоте, можно установить нижний отступ
    marginBottom: 10,
  },
  helpButton: {
    position: 'absolute',
    right: 10,
    top: 10, // Подберите значение, чтобы кнопка располагалась в правом верхнем углу Header
    backgroundColor: 'rgba(64, 156, 51, 0.3)',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarContainer: { marginTop: 20, marginBottom: 10 },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  email: { fontSize: 16, marginVertical: 10 },
  routes: { fontSize: 16, marginBottom: 30 },
  buttons: { width: '100%' },
});
