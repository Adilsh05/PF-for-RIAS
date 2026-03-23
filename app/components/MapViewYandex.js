// /app/components/MapViewYandex.js
import React from 'react';
import { StyleSheet, View } from 'react-native';
import YaMap, { Marker } from 'react-native-yamap-plus';

YaMap.init('73f50ad7-9b5d-4f52-a616-6317e894c3e1');

const MapViewYandex = ({ location, markers = [], small = false }) => {
  const center = location || { latitude: 44.9572, longitude: 34.1108 };

  return (
    <View style={[styles.container, small && styles.small]}>
      <YaMap
        style={styles.map}
        showUserPosition={!small}
        nightMode={false}
        initialRegion={{
          lat: center.latitude,
          lon: center.longitude,
          zoom: 14,
        }}
        zoomGesturesEnabled={!small}
        rotateGesturesEnabled={!small}
        scrollGesturesEnabled={!small}
      >
        {markers.map((marker, index) => (
          <Marker
            key={index}
            point={{ lat: marker.latitude, lon: marker.longitude }}
            source={
              marker.available && marker.available > 0
                ? require('../../assets/marker-green.png')
                : require('../../assets/marker-red.png')
            }
            onPress={marker.onPress} // <-- используй переданный обработчик
          />
        ))}
      </YaMap>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  small: { height: 150 },
  map: { width: '100%', height: '100%' },
});

export default MapViewYandex;

