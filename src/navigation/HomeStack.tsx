import React, { useState, useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import DetailMusicScreen from '../screens/DetailMusic';
import EditMusicScreen from '../screens/EditMusicScreen';
import LoginScreen from '../screens/LoginScreen';
import ProfileScreen from '../screens/ProfileScreen'; // Pastikan ProfileScreen diimpor
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { ActivityIndicator, View, StyleSheet } from 'react-native';

export type HomeStackParamList = {
  Login: undefined; // Untuk LoginScreen
  MusicCollection: undefined;
  DetailMusic: { id: string };
  EditMusic: { id: string };
  Profile: undefined;
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

const HomeStack = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsLoggedIn(!!user); // True jika user ada, false jika tidak
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Tampilkan spinner saat loading
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <Stack.Navigator initialRouteName={isLoggedIn ? "MusicCollection" : "Login"}>
      {!isLoggedIn ? (
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }} // Opsional: sembunyikan header
        />
      ) : (
        <>
          <Stack.Screen
            name="MusicCollection"
            component={HomeScreen}
            options={{ title: 'Music Collection' }}
          />
          <Stack.Screen name="DetailMusic" component={DetailMusicScreen} />
          <Stack.Screen name="EditMusic" component={EditMusicScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});

export default HomeStack;
