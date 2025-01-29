import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Music } from '../types/music';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';
import { getMusicById, deleteMusicFromDatabase } from '../services/MusicService';
import * as Animatable from 'react-native-animatable';

// Gambar default dari assets
const defaultCoverImage = require('../assets/cover.jpeg');

type DetailMusicScreenRouteProp = RouteProp<RootStackParamList, 'DetailMusic'>;
type DetailMusicScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'DetailMusic'
>;

const DetailMusic = () => {
  const [music, setMusic] = useState<Music | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const route = useRoute<DetailMusicScreenRouteProp>();
  const navigation = useNavigation<DetailMusicScreenNavigationProp>();
  const { id } = route.params;

  // Mengambil detail musik saat layar difokuskan
  useFocusEffect(
    useCallback(() => {
      fetchMusicDetail();
    }, [id])
  );

  const fetchMusicDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      const musicData = await getMusicById(id); // Mengambil data berdasarkan ID dari Supabase
      setMusic(musicData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch music details');
      console.error('Error fetching music detail:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this music?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMusicFromDatabase(id); // Menghapus data berdasarkan ID dari Supabase
              Alert.alert('Success', 'Music deleted successfully');
              navigation.goBack();
            } catch (err: any) {
              Alert.alert('Error', err.message || 'Failed to delete music');
              console.error('Error deleting music:', err);
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleEdit = () => {
    if (music) {
      navigation.navigate('EditMusic', { id: music?.id as string });
    } else {
      Alert.alert('Error', 'Music data is missing. Cannot edit.');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#00D4FF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchMusicDetail}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <Animatable.View animation="fadeInUp" duration={800} style={styles.container}>
      {music ? (
        <>
          {/* Gambar Cover Lagu */}
          <Image
            source={music.cover_url ? { uri: music.cover_url } : defaultCoverImage}
            style={styles.songImage}
          />

          {/* Informasi Lagu */}
          <Text style={styles.songTitle}>{music.title || 'Unknown Title'}</Text>
          <Text style={styles.songArtist}>{music.artist || 'Unknown Artist'}</Text>

          {/* Tombol Edit */}
          <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
            <Text style={styles.editButtonText}>Edit Music</Text>
          </TouchableOpacity>

          {/* Tombol Delete */}
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Text style={styles.deleteButtonText}>Delete Music</Text>
          </TouchableOpacity>
        </>
      ) : (
        <Text style={styles.error}>No data found for this music</Text>
      )}
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  songImage: {
    width: 150,
    height: 150,
    borderRadius: 8,
    marginBottom: 20,
  },
  songTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#764079',
    textAlign: 'center',
    marginBottom: 10,
  },
  songArtist: {
    fontSize: 16,
    color: '#764079',
    textAlign: 'center',
    marginBottom: 30,
  },
  editButton: {
    backgroundColor: '#764079',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginBottom: 20,
  },
  editButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#FF4D4D',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  deleteButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#aaa',
    marginTop: 10,
  },
  error: {
    color: 'red',
    textAlign: 'center',
    marginBottom: 20,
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

export default DetailMusic;
