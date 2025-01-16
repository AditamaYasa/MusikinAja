import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Button,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Animatable from 'react-native-animatable';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { Music } from '../types/music';
import { RootStackParamList } from '../navigation/types';

type HomeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'MusicCollection'
>;

const HomeScreen = () => {
  const [musics, setMusics] = useState<Music[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  console.log('Database instance:', db);

  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  
  // Fungsi untuk mengambil data musik
  const fetchMusics = async () => {
    setLoading(true);
    setError(null);
    try {
      const musicCollection = await getDocs(collection(db, 'musics')); // Mengambil koleksi 'musics'
      const fetchedMusics = musicCollection.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Music[]; // Tambahkan properti `id` secara manual
      setMusics(fetchedMusics);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch music list.');
      console.error('Error fetching musics:', err);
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
    <Animatable.View
      style={styles.item}
      animation="fadeInUp"
      duration={500}
      delay={index * 100}
    >
      <Text style={styles.title}>{item.title}</Text>
      <Text>
        {item.artist} - {item.genre || 'Unknown Genre'} (
        {item.releaseYear !== undefined ? item.releaseYear : 'N/A'})
      </Text>
      <Button
        title="Go To Details Music"
        onPress={() => {
          if (item.id) {
            navigation.navigate('DetailMusic', { id: item.id });
          } else {
            console.error('Error: ID is null');
          }
        }}
      />
    </Animatable.View>
  );

  // Tampilan jika sedang memuat data
  if (loading) {
    return (
      <Animatable.View animation="fadeIn" duration={800} style={styles.center}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Loading music list...</Text>
      </Animatable.View>
    );
  }

  // Tampilan jika ada error
  if (error) {
    return (
      <Animatable.View animation="shake" duration={500} style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <Button title="Retry" onPress={fetchMusics} />
      </Animatable.View>
    );
  }

  // Tampilan utama
  return (
    <Animatable.View animation="fadeIn" duration={800} style={styles.container}>
      <View style={[styles.buttonWrapper, { marginBottom: isLandscape ? 20 : 10 }]}>
        <Button
          title="Add New Music"
          onPress={() => navigation.navigate('AddMusic')}
        />
      </View>
      <FlatList
        data={musics}
        contentContainerStyle={styles.listContent}
        keyExtractor={(item) => item?.id ?? Math.random().toString()}
        renderItem={renderMusicItem}
        ListEmptyComponent={<Text style={styles.empty}>No music available.</Text>}
      />
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
  },
  buttonWrapper: {
    alignSelf: 'center',
    width: '100%',
  },
  listContent: {
    flexGrow: 1,
    paddingTop: 10,
  },
  item: {
    marginBottom: 10,
    padding: 10,
    borderWidth: 1,
    borderRadius: 5,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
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
});

export default HomeScreen;
