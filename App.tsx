import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import BottomTabs from './src/navigation/BottomTabs';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import { ActivityIndicator, View } from 'react-native';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import HomeScreen from './src/screens/HomeScreen';
import HomeStack from './src/navigation/HomeStack';

// Konfigurasi Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBIv1pth7Wcn4Ldb1VHV2vSucdbLISj6LM",
  authDomain: "project-uas-ecd15.firebaseapp.com",
  projectId: "project-uas-ecd15",
  storageBucket: "project-uas-ecd15.firebasestorage.app",
  messagingSenderId: "634544532152",
  appId: "1:634544532152:web:407b6b4f83b8b5ebc4e24d",
};

const Stack = createStackNavigator();

// Stack untuk login dan register
const AuthStack = () => {
  console.log("AuthStack is active");
  return (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
  );
};

// Stack untuk layar utama
const MainStack = () => {
  console.log("MainStack is active");
  return (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
     <Stack.Screen name="BottomTabs" component={BottomTabs} />
  </Stack.Navigator>
);
};

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false); // Status login
  const [loading, setLoading] = useState(true); // Status inisialisasi

  useEffect(() => {
    // Inisialisasi Firebase
    if (!getApps().length) {
      initializeApp(firebaseConfig);
    } 

    // Pantau autentikasi Firebase
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log("Auth State Changed:", user ? user.email : "No user");
      setIsLoggedIn(!!user); // True jika user ada, false jika tidak
      setLoading(false); // Inisialisasi selesai
      console.log("User is logged in:", !!user);
    });

    return () => unsubscribe(); // Bersihkan listener saat komponen unmount
  }, []);

  if (loading) {
    // Tampilkan indikator loading
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isLoggedIn === null ? (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    </View>
  ) : isLoggedIn ? (
    <MainStack />
  ) : (
    <AuthStack />
  )}
    </NavigationContainer>
  );
};

export default App;
