import React, { useState, useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import DetailMusicScreen from '../screens/DetailMusic';
import EditMusicScreen from '../screens/EditMusicScreen';
import LoginScreen from '../screens/LoginScreen';
import ProfileScreen from '../screens/ProfileScreen';
import PlayingNowScreen from '../screens/PlayingNowScreen'; 
import RegisterScreen from '../screens/RegisterScreen';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { ActivityIndicator, View, StyleSheet } from 'react-native';

export type HomeStackParamList = {
  Login: undefined;
  MusikinAja: undefined;
  DetailMusic: { id: string };
  EditMusic: { id: string };
  Profile: undefined;
  Register: undefined;
  PlayingNow: { id: string };
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

const HomeStack = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsLoggedIn(!!user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: '#141414' }]}>
        <ActivityIndicator size="large" color="#00D4FF" />
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={isLoggedIn ? 'MusikinAja' : 'Login'}
      screenOptions={{
        headerStyle: { backgroundColor: '#764079' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      {!isLoggedIn ? (
        <>
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ title: 'Login', headerShown: false }}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ title: 'Register', headerShown: true }}
          />
        </>
      ) : (
        <>
          <Stack.Screen
            name="MusikinAja"
            component={HomeScreen}
            options={{ title: 'Musikin Aja' }}
          />
          <Stack.Screen
            name="DetailMusic"
            component={DetailMusicScreen}
            options={{ title: 'Music Details' }}
          />
          <Stack.Screen
            name="EditMusic"
            component={EditMusicScreen}
            options={{ title: 'Edit Music' }}
          />
          <Stack.Screen
            name="PlayingNow"
            component={PlayingNowScreen}
            options={{ title: 'Now Playing' }}
          />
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
  },
});

export default HomeStack;
