import React, { useEffect, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Image, useWindowDimensions } from 'react-native';
import HomeStack from '../navigation/HomeStack';
import AddMusicScreen from '../screens/AddMusicScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { getAllMusics } from '../api/SupabaseService'; // Import fungsi dari SupabaseServices
import { Music } from '../types/music';
import HomeScreen from '../screens/HomeScreen';

const Tab = createBottomTabNavigator();

const BottomTabs = () => {
  const { width } = useWindowDimensions();
  const isTablet = width > 768;

  const [musics, setMusics] = useState<Music[]>([]);

  // Mengambil data musik dari Supabase
  useEffect(() => {
    const fetchMusics = async () => {
      try {
        const data = await getAllMusics(); // Mengambil data dari Supabase
        setMusics(data || []);
      } catch (error) {
        console.error('Error fetching music:', error);
      }
    };

    fetchMusics();
  }, []); // Tidak lagi tergantung pada `dataSource`

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: () => {
          let iconSource;

          switch (route.name) {
            case 'HomeStack':
              iconSource = require('../assets/home.png');
              break;
            case 'AddMusic':
              iconSource = require('../assets/music.png');
              break;
            case 'Profile':
              iconSource = require('../assets/profile.png');
              break;
            default:
              iconSource = require('../assets/help.png');
              break;
          }

          return (
            <Image
              source={iconSource}
              style={{ width: 24, height: 24 }}
              resizeMode="contain"
            />
          );
        },
        tabBarActiveTintColor: '#775584',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
        tabBarStyle: {
          display: isTablet ? 'none' : 'flex',
          height: 60,
          paddingBottom: 10,
          paddingTop: 10,
          borderTopWidth: 0,
        },
      })}
    >
      <Tab.Screen
        name="HomeStack"
        component={HomeStack}
        options={{ title: 'Home' }}
      />
      <Tab.Screen
        name="AddMusic"
        component={AddMusicScreen}
        options={{ title: 'Add Music' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

export default BottomTabs;
