import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getAllMusicsFromDatabase } from '../services/MusicService'
import { getUserFromDatabase } from '../services/UserService';
import { Music } from '../types/music';
import { RootStackParamList } from '../navigation/types';

type HomeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'MusikinAja'
>;

const HomeScreen = () => {
  const [musics, setMusics] = useState<Music[]>([]);
  const [user, setUser] = useState<{ displayName: string; email: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigation = useNavigation<HomeScreenNavigationProp>();

  // Fungsi untuk mengambil data musik dari Supabase
  const fetchMusics = async () => {
    setLoading(true);
    setError(null);
    try {
      const [userData, musicData] = await Promise.all([
        getUserFromDatabase('user@example.com'), // Ganti dengan email pengguna
        getAllMusicsFromDatabase(),
      ]);

      // Simpan data ke state
      setUser(userData);
      setMusics(musicData || []);
  } catch (error) {
    setError('Failed to fetch musics');
    console.error('Error fetching musics:', error);
  } finally {
    setLoading(false);
  }
  };

  // Mengambil data saat layar difokuskan
  useFocusEffect(
    useCallback(() => {
      fetchMusics();
    }, [])
  );
  

  // Fungsi untuk merender item musik
  const renderMusicItem = ({ item, index }: { item: Music; index: number }) => (
    <View style={styles.musicCard}>
      <Image
        source={{ uri: item.cover_url || 'https://via.placeholder.com/150' }}
        style={styles.musicImage}
      />
      <View style={styles.musicOverlay}>
        <Text style={styles.musicTitle}>{item.title}</Text>
        <Text style={styles.musicSubtitle}>{item.artist}</Text>
        <TouchableOpacity
          style={styles.playButton}
          onPress={() => {
            if (item.id) {
              // Navigasi ke PlayingNowScreen
              navigation.navigate('PlayingNow', { id: item.id });
            } else {
              console.error('Error: ID is null');
            }
          }}
        >
          <Image source={require('../assets/play.png')} 
          style={{
            width: 20,
            height: 20,
            tintColor: '#fff', // Menyesuaikan warna gambar
  }}
/>

        </TouchableOpacity>
      </View>
    </View>
  );

  // Tampilan jika sedang memuat data
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#00D4FF" />
        <Text>Loading music list...</Text>
      </View>
    );
  }

  // Tampilan jika ada error
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity onPress={fetchMusics} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Tampilan utama
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {user?.displayName || 'Guest'}</Text>
        <Text style={styles.subGreeting}>What you want to hear today?</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <TextInput
          placeholder="Search"
          placeholderTextColor="#aaa"
          style={styles.searchInput}
        />
      </View>

      {/* Music Cards */}
      <FlatList
        data={musics}
        contentContainerStyle={styles.musicList}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item?.id ?? Math.random().toString()}
        renderItem={renderMusicItem}
        ListEmptyComponent={<Text style={styles.empty}>No music available.</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFF',
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  header: {
    marginBottom: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#764079',
  },
  subGreeting: {
    fontSize: 16,
    color: '#775584',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#764079',
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    paddingVertical: 10,
  },
  searchIcon: {
    marginRight: 10,
  },
  micIcon: {
    marginLeft: 10,
  },
  musicList: {
    marginBottom: 20,
  },
  musicCard: {
    width: 150,
    height: 200,
    marginRight: 15,
    borderRadius: 10,
    overflow: 'hidden',
  },
  musicImage: {
    width: '100%',
    height: '100%',
  },
  musicOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  musicTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  musicSubtitle: {
    fontSize: 12,
    color: '#aaa',
    marginBottom: 10,
  },
  playButton: {
    alignSelf: 'flex-end',
    backgroundColor: '#764079',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  error: {
    color: 'red',
    textAlign: 'center',
    marginBottom: 10,
  },
  empty: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#999',
  },
  retryButton: {
    backgroundColor: '#333',
    padding: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
  },
});

export default HomeScreen;
