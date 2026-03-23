// /app/services/location.js
import { PermissionsAndroid, Platform } from 'react-native';
import Geolocation from '@react-native-community/geolocation';

export const getCurrentLocation = () => {
  return new Promise(async (resolve, reject) => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          return reject('Разрешение на геолокацию не получено');
        }
      }

      Geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          resolve({ latitude, longitude });
        },
        (error) => reject(error.message),
        {
          enableHighAccuracy: true,
          timeout: 20000,       // увеличено
          maximumAge: 20000,    // разрешить использовать кэш
          distanceFilter: 0,
        }
      );
    } catch (err) {
      reject(err);
    }
  });
};

