import AsyncStorage from '@react-native-async-storage/async-storage';
import { parkings } from './parkings';
import { v4 as uuidv4 } from 'uuid';

export const getParkingById = async (id) => {
  return parkings.find(p => p.id === id);
};

export const saveBooking = async (booking) => {
  const all = await getBookings();
  const id = uuidv4();
  all.push({ ...booking, id });
  await AsyncStorage.setItem('bookings', JSON.stringify(all));
};

export const getBookings = async () => {
  const data = await AsyncStorage.getItem('bookings');
  return data ? JSON.parse(data) : [];
};

export const deleteBooking = async (id) => {
  const all = await getBookings();
  const filtered = all.filter(b => b.id !== id);
  await AsyncStorage.setItem('bookings', JSON.stringify(filtered));
};
