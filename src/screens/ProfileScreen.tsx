import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Button, Alert } from 'react-native';
import { getAuth, signOut, User } from 'firebase/auth';

const ProfileScreen = () => {
  const [user, setUser] = useState<User | null>(null); // State untuk menyimpan data pengguna
  const auth = getAuth(); // Dapatkan instance Firebase Auth

  useEffect(() => {
    // Ambil data pengguna yang sedang login
    const currentUser = auth.currentUser;
    if (currentUser) {
      setUser(currentUser);
    }
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth); // Logout pengguna
      Alert.alert('Logged out', 'You have been logged out successfully.');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to log out.');
    }
  };

  return (
    <View style={styles.container}>
      {user ? (
        <>
          <Text style={styles.title}>Welcome, {user.displayName || 'User'}!</Text>
          <Text>Email: {user.email || 'No email provided'}</Text>
          <Text>UID: {user.uid}</Text>
          <Button title="Logout" onPress={handleLogout} />
        </>
      ) : (
        <Text>No user is currently logged in.</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
});

export default ProfileScreen;
