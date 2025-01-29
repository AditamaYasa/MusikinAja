import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Slider from '@react-native-community/slider';
import { getMusicById } from '../services/MusicService';
import { Music } from '../types/music';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Sound from 'react-native-sound';


const PlayingNowScreen = () => {
  const [music, setMusic] = useState<Music | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [player, setPlayer] = useState<Sound | null>(null);
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sound, setSound] = useState<Sound | null>(null);

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'PlayingNow'>>();
  const { id } = route.params;

  // Ambil detail musik berdasarkan ID
  useEffect(() => {
    if (!id) {
      Alert.alert('Error', 'Invalid music ID.');
      navigation.goBack();
      return;
    }

    const fetchMusic = async () => {
      try {
        const musicData = await getMusicById(id);
        if (musicData) {
          setMusic(musicData);
        } else {
          Alert.alert('Error', 'Music not found.');
          navigation.goBack();
        }
      } catch (err) {
        console.error('Error fetching music:', err);
        Alert.alert('Error', 'Failed to load music details.');
      } finally {
        setLoading(false);
      }
    };

    fetchMusic();
  }, [id]);

  const loadAndPlayMusic = async () => {
    if (!music?.file_url) {
      Alert.alert('Error', 'Music file URL is missing.');
      return;
    }
  
    if (player) {
      player.release(); // Bersihkan player jika sudah ada
      setPlayer(null);
    }
  
    const newPlayer = new Sound(music.file_url, Sound.MAIN_BUNDLE, (error) => {
      if (error) {
        console.error('Error loading sound:', error);
        Alert.alert('Error', 'Failed to load music file.');
        return;
      }
  
      setDuration(newPlayer.getDuration()); // Set durasi
      newPlayer.play(() => {
        setIsPlaying(false);
        newPlayer.release();
        setPlayer(null);
      });
  
      setPlayer(newPlayer);
      setIsPlaying(true);
    });
  };
  
  
  const stopMusic = () => {
    if (player) {
      player.stop(() => {
        setIsPlaying(false);
      });
    }
  };
  
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && player) {
      interval = setInterval(() => {
        player.getCurrentTime((time) => setCurrentTime(Math.floor(time)));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, player]);

  useEffect(() => {
    return () => {
      if (player) {
        player.release();
      }
    };
  }, [player]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#00D4FF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!music) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Music not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
        <Image source={require('../assets/back1.png')} style={{ width: 30, height: 30, tintColor: '#fff'}}/>
        </TouchableOpacity>
        <Text style={styles.headerText}>Playing Now</Text>
        <TouchableOpacity
          onPress={() => {
            if (music.id) {
              navigation.navigate('DetailMusic', { id: music.id });
            } else {
              Alert.alert('Error', 'Music ID is missing.');
            }
          }}
        >
          <Image source={require('../assets/titik.png')} style={{ width: 50, height: 50, tintColor: '#fff'}}/>
        </TouchableOpacity>
      </View>

      {/* Cover Image */}
      <Image
        source={require('../assets/cover1.png')}
        style={styles.coverImage}
      />

      {/* Title and Artist */}
      <View style={styles.songInfo}>
        <Text style={styles.songTitle}>{music.title || 'Unknown Title'}</Text>
        <Text style={styles.songArtist}>{music.artist || 'Unknown Artist'}</Text>
      </View>

      {/* Slider */}
      <View style={styles.sliderContainer}>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={music.duration || 0}
          value={currentTime}
          minimumTrackTintColor="#fffff"
          maximumTrackTintColor="#fff"
          thumbTintColor="#fffff"
          onValueChange={(value) => setCurrentTime(value)}
        />
        <View style={styles.timeContainer}>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity>
        <Image source={require('../assets/back.png')} style={{ width: 50, height: 50, tintColor: '#fff'}}/>
        </TouchableOpacity>
        <TouchableOpacity style={styles.playButton}
           onPress={() => {
            if (isPlaying) {
              stopMusic();
            } else {
              loadAndPlayMusic();
            }
          }}
        >
          <Image
            source={isPlaying ? require('../assets/pause.png') : require('../assets/play.png')}
            style={{ width: 50, height: 50, tintColor: isPlaying ? '#ff4757' : '#764079' }}
          />
        </TouchableOpacity>
        <TouchableOpacity>
        <Image source={require('../assets/forward.png')} style={{ width: 50, height: 50, tintColor: '#fff'}}/>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#764079',
    paddingHorizontal: 20,
    paddingTop: 50,
    alignItems: 'center',
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  coverImage: {
    width: 300,
    height: 300,
    borderRadius: 10,
    marginBottom: 20,
  },
  songInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  songTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  songArtist: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
  },

  sliderContainer: {
    width: '100%',
    marginBottom: 20,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontSize: 14,
    color: '#fff',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '80%',
  },
  playButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#fff',
    marginTop: 10,
  },
  error: {
    fontSize: 16,
    color: 'red',
    marginTop: 10,
  },
});

export default PlayingNowScreen;
