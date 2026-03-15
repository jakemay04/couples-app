import { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { ref, set, onValue } from 'firebase/database';
import { auth, db } from '../firebase';

export default function MapScreen() {
  const [myLocation, setMyLocation] = useState(null);
  const [herLocation, setHerLocation] = useState(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 30000 },
        (loc) => {
          const { latitude, longitude } = loc.coords;
          setMyLocation({ latitude, longitude });

          set(ref(db, `locations/${auth.currentUser.uid}`), {
            latitude,
            longitude,
            timestamp: Date.now(),
          });
        }
      );
    })();

    const usersRef = ref(db, 'locations');
    onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) return;
      Object.entries(data).forEach(([uid, loc]) => {
        if (uid !== auth.currentUser.uid) {
          setHerLocation(loc);
        }
      });
    });
  }, []);

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        showsUserLocation
        region={myLocation ? {
          ...myLocation,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        } : undefined}
      >
        {myLocation && (
          <Marker coordinate={myLocation} title="You" pinColor="blue" />
        )}
        {herLocation && (
          <Marker coordinate={herLocation} title="Her" pinColor="red" />
        )}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
});