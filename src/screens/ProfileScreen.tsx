import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Image,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { getAuth, signOut, User } from 'firebase/auth';
import { getUserFromDatabase } from '../services/UserService';

const ProfileScreen = () => {
  const [user, setUser] = useState<User | null>(null); // Data dari Firebase
  const [profile, setProfile] = useState<any>(null); // Data dari Supabase
  const [loading, setLoading] = useState(true);
  const auth = getAuth();

  useEffect(() => {
    const fetchUserData = async () => {
      const currentUser = auth.currentUser;

      if (currentUser) {
        setUser(currentUser);

        try {
          const userProfile = await getUserFromDatabase(currentUser.uid);
          if (userProfile) {
            setProfile(userProfile);
          } else {
            Alert.alert('Error', 'User data not found in the database.');
          }
        } catch (err) {
          console.error('Error fetching user profile:', err);
          Alert.alert('Error', 'Failed to fetch profile data.');
        }
      }
      setLoading(false);
    };

    fetchUserData();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      Alert.alert('Logged out', 'You have been logged out successfully.');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to log out.');
    }
  };

  const profileOptions = [
    {
      section: 'Personal Information',
      options: [
        { title: 'Name', value: profile?.displayName || user?.displayName || 'User' },
        { title: 'Email', value: profile?.email || user?.email || 'No email provided' },
      ],
    },
    {
      section: 'About',
      options: [
        { title: 'Privacy', image: require('../assets/titik.png') }, // Gambar dari assets
        { title: 'Storage', image: require('../assets/titik.png') }, // Gambar dari assets
        { title: 'Audio Quality', image: require('../assets/titik.png') }, // Gambar dari assets
      ],
    },
  ];

  const renderOption = (
    option: { title: string; value?: string; image?: any },
    index: number
  ) => (
    <TouchableOpacity key={index} style={styles.option}>
      <Text style={styles.optionText}>{option.title}</Text>
      {option.value ? (
        <Text style={styles.optionValue}>{option.value}</Text>
      ) : (
        <Image source={option.image} style={styles.optionImage} />
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Profile Header */}
      <View style={styles.header}>
        <Image
          source={
            profile?.photoUrl || user?.photoURL
            ? { uri: profile?.photoUrl || user?.photoURL }
            : require('../assets/cover.jpeg') // Gambar default dari assets
        }
          style={styles.profileImage}
        />
        <Text style={styles.profileName}>
          {profile?.displayName || user?.displayName || 'User'}
        </Text>
      </View>

      {/* Profile Options */}
      <FlatList
        data={profileOptions}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{item.section}</Text>
            {item.options.map(renderOption)}
          </View>
        )}
      />

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF', // Warna latar putih
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 10,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000', // Warna teks hitam
  },
  listContainer: {
    paddingBottom: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000', // Warna teks hitam
    marginBottom: 10,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#EFEFEF', // Latar opsi abu-abu terang
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  optionText: {
    fontSize: 16,
    color: '#000', // Warna teks hitam
  },
  optionValue: {
    fontSize: 16,
    color: '#555', // Warna teks abu-abu
  },
  optionImage: {
    width: 20,
    height: 20, // Ukuran gambar
  },
  logoutButton: {
    backgroundColor: '#764079', // Tombol logout merah
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  logoutButtonText: {
    color: '#FFF', // Warna teks putih
    fontSize: 16,
    fontWeight: 'bold',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#000', // Warna teks hitam
    fontSize: 16,
  },
});

export default ProfileScreen;
