import React, { useState } from 'react';
import {
  View,
  TextInput,
  Alert,
  StyleSheet,
  Text,
  Pressable,
  Image
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Music } from '../types/music';
import DocumentPicker from 'react-native-document-picker';
import { addMusicToDatabase, uploadToSupabase } from '../services/MusicService';
import RNFS from 'react-native-fs'

const coverImage = require('../assets/cover1.png')

const resolveFilePath = async (contentUri: string): Promise<string> => {
  if (contentUri.startsWith('content://')) {
    const fileName = `${Date.now()}_temp.mp3`;
    const destPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;
    await RNFS.copyFile(contentUri, destPath);
    return destPath; // Path lokal yang valid
  }
  return contentUri; // Jika sudah berupa path file
};

const getBlobFromUri = async (uri: string): Promise<Blob> => {
  try {
    const response = await fetch(uri);
    if (!response.ok) {
      throw new Error(`Failed to fetch file: ${response.statusText}`);
    }
    return await response.blob();
  } catch (error) {
    console.error('Error in getBlobFromUri:', error);
    throw error;
  }
};



const AddMusicScreen = () => {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [genre, setGenre] = useState('');
  const [release_year, setReleaseYear] = useState<string>('');
  const [file, setFile] = useState<any>(null);
  const navigation = useNavigation();

  const handleFilePick = async () => {
    try {
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.audio],
      });

      setFile({
        uri: result[0].uri,
        name: result[0].name,
        type: result[0].type,
      });

      console.log('File picked:', result[0]);
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        console.log('User canceled file picker');
      } else {
        console.error('Error picking file:', err);
        Alert.alert('Error', 'Failed to pick a file');
      }
    }
  };

  const handleAddMusic = async () => {
    if (!title || !artist || !file || (release_year && isNaN(Number(release_year)))) {
      Alert.alert('Error', 'Title, Artist, Release Year, and File are required');
      return;
    }

    try {
      console.log('File to be uploaded:', file.uri);
  
      const resolvedPath = await resolveFilePath(file.uri);
      console.log('Resolved Path:', resolvedPath);
  
      const response = await fetch(`file://${resolvedPath}`);
      if (!response.ok) {
        throw new Error('Failed to fetch file for upload');
      }
  
      const fileBlob = await response.blob();
      console.log('Blob size:', fileBlob.size);
      console.log('File Blob Details:', {
        size: fileBlob.size,
        type: fileBlob.type,
      });
      
  
      const fileUrl = await uploadToSupabase(fileBlob, file.name);
      console.log('File URL:', fileUrl);
  

      const coverImagePath = Image.resolveAssetSource(coverImage).uri;

      const encodedFileUrl = encodeURIComponent(fileUrl);
      console.log('Encoded File URL:', encodedFileUrl);

      
      const newMusic = {
        title,
        artist,
        genre: genre || 'unknown',
        release_year: parseInt(release_year, 10),
        file_url: encodeURI(fileUrl), // URL file hasil upload
        cover_url: coverImagePath, // Gambar cover
      };
      console.log('Data to be added:', newMusic);

      await addMusicToDatabase(newMusic);

      Alert.alert('Success', 'Music added successfully');
      navigation.goBack();
    } catch (error) {
      console.error('Error adding music:', error);
      Alert.alert('Error', 'Failed to add music');
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Title"
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={styles.input}
        placeholder="Artist"
        value={artist}
        onChangeText={setArtist}
      />
      <TextInput
        style={styles.input}
        placeholder="Genre"
        value={genre}
        onChangeText={setGenre}
      />
      <TextInput
        style={styles.input}
        placeholder="Release Year"
        value={release_year}
        keyboardType="numeric"
        onChangeText={setReleaseYear}
      />
      <Pressable style={styles.filePicker} onPress={handleFilePick}>
        <Text style={styles.filePickerText}>
          {file ? file.name : 'Choose a music file'}
        </Text>
      </Pressable>
      <Pressable onPress={handleAddMusic} style={styles.button}>
        <Text style={styles.buttonText}>Add Music</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#FFFFF' },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 15,
    paddingLeft: 8,
    borderRadius: 5,
    backgroundColor: '#ffff',
  },
  filePicker: {
    marginVertical: 15,
    padding: 10,
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 5,
    backgroundColor: '#fff',
  },
  filePickerText: { color: '#000', fontSize: 14 },
  button: {
    backgroundColor: '#764079',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default AddMusicScreen;
