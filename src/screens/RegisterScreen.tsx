import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Text,
  Alert,
  Image,
} from 'react-native';
import { auth } from '../services/FirebaseConfig';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation
import { StackNavigationProp } from '@react-navigation/stack'; // Import StackNavigationProp
import { RootStackParamList } from '../navigation/types'; // Import RootStackParamList
import { addUserToDatabase } from '../services/UserService';

type RegisterScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Register'>; // Tentukan tipe navigasi

const RegisterScreen = () => {
  const [displayName, setdisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const navigation = useNavigation<RegisterScreenNavigationProp>();// Initialize navigation

  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleRegister = async () => {
    if (!displayName || !email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const trimmedEmail = email.trim();

    if (!isValidEmail(trimmedEmail)) {
      Alert.alert('Error', 'Invalid email format');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      await addUserToDatabase(user.email || '', displayName);
      console.log("User registered:", user.email); // Setelah createUserWithEmailAndPassword
      await auth.signOut();
      console.log("User signed out after registration."); // Setelah signOut

      Alert.alert('Success', 'Account created successfully!');
      navigation.navigate('Login'); // Navigate to LoginScreen after registration
    } catch (error: any) {
      let errorMessage = 'Registration failed';
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = 'Email is already in use';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Invalid email address';
          break;
        case 'auth/weak-password':
          errorMessage = 'Password is too weak';
          break;
        default:
          errorMessage = 'An unknown error occurred';
      }
      Alert.alert('Error', errorMessage);
    }
  };

  const handleGoToLogin = () => {
    navigation.navigate('Login'); // Navigate to LoginScreen if user already has an account
  };

  return (
    <View style={styles.container}>
      <Image source={require('../assets/logo.png')} style={styles.logo} />
      <Text style={styles.appName}>Musikin Aja</Text>
      <Text style={styles.title}>Create a new account</Text>

      <TextInput
        style={styles.input}
        placeholder="Name"
        placeholderTextColor="#aaa"
        value={displayName}
        onChangeText={setdisplayName}
      />
      <TextInput
        style={styles.input}
        placeholder="Email address"
        placeholderTextColor="#aaa"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#aaa"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
        <Text style={styles.registerButtonText}>Sign up</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.loginRedirectButton} onPress={() => navigation.navigate('Login')}>
        <Text style={styles.loginRedirectText}>Already have an account? Login here</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFF', // Latar belakang gelap
    padding: 20,
  },
  logo: {
    width: 60,
    height: 60,
    marginBottom: 10,
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#764079',
    marginBottom: 5,
  },
  title: {
    fontSize: 16,
    color: '#6F27GA',
    marginBottom: 20,
  },
  input: {
    width: '100%',
    height: 50,
    backgroundColor: '#ffff',
    borderRadius: 8,
    paddingHorizontal: 15,
    color: '#6F27GA',
    marginBottom: 15,
  },
  registerButton: {
    width: '100%',
    height: 50,
    backgroundColor: '#764079',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginBottom: 20,
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginRedirectButton: {
    marginTop: 10,
  },
  loginRedirectText: {
    color: '#764079',
    fontSize: 14,
  },
});

export default RegisterScreen;
