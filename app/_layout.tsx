import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import LoginScreen from './login';
import MapScreen from './MapScreen';
import ChatScreen from './ChatScreen';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

export default function RootLayout() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [screen, setScreen] = useState('map');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  if (loading) return null;
  if (!user) return <LoginScreen onLogin={() => {}} />;

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, screen === 'map' && styles.activeTab]}
          onPress={() => setScreen('map')}
        >
          <Text style={[styles.tabText, screen === 'map' && styles.activeTabText]}>Map</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, screen === 'chat' && styles.activeTab]}
          onPress={() => setScreen('chat')}
        >
          <Text style={[styles.tabText, screen === 'chat' && styles.activeTabText]}>Chat</Text>
        </TouchableOpacity>
      </View>
      {screen === 'map' ? <MapScreen /> : <ChatScreen />}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: { flexDirection: 'row', paddingTop: 52, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee' },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  activeTab: { borderBottomWidth: 2, borderColor: '#ff6b8a' },
  tabText: { fontSize: 15, color: '#999' },
  activeTabText: { color: '#ff6b8a', fontWeight: '600' },
});