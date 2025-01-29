import { supabase } from '../services/SupabaseClient';

import axios from 'axios';
const SUPABASE_URL = 'https://hcnqmcrsmmjokbpoluko.supabase.co';
const SUPABASE_BUCKET = 'musikinaja';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhjbnFtY3JzbW1qb2ticG9sdWtvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Mzc0NzkyNDAsImV4cCI6MjA1MzA1NTI0MH0.ZO4giOHctz2XPdWKaSwcbvru2ItVmoc5jjsDP7rxw5M';

export const uploadToSupabase = async (fileBlob: Blob, fileName: string): Promise<string> => {

  const filePath = `uploads/${fileName}`;
  const uploadUrl = `${SUPABASE_URL}/storage/v1/object/${SUPABASE_BUCKET}/${filePath}`;
  console.log("File size before upload:", fileBlob.size)
  console.log("File type:", fileBlob.type)

  try {
    // Lakukan request upload menggunakan Axios
    const response = await axios.post(uploadUrl, fileBlob, {
      headers: {
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`, // Header otorisasi
        'Content-Type': fileBlob.type || 'application/octet-stream', // Set Content-Type sesuai tipe file
      },
      maxContentLength: Number.POSITIVE_INFINITY,
      maxBodyLength: Number.POSITIVE_INFINITY,
    });

    console.log("Response status:", response.status)
    console.log("Response data:", response.data)


    if (response.status >= 200 && response.status < 300) {
      if (response.data && response.data.size) {
        console.log("Uploaded file size:", response.data.size)
        if (response.data.size !== fileBlob.size) {
          throw new Error(`File size mismatch. Original: ${fileBlob.size}, Uploaded: ${response.data.size}`)
        }
      } else {
        console.warn("Unable to verify uploaded file size")
      }
    } else {
      throw new Error(`Failed to upload file. Status: ${response.status}`)
    }

    // Dapatkan URL publik
    const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${SUPABASE_BUCKET}/${filePath}`;
    return publicUrl;
  } catch (error: any) {
    console.error('Error response from Supabase:', error.response?.data || error.message);
    if (error.response) {
      console.error("Error status:", error.response.status)
      console.error("Error headers:", error.response.headers)
    }
    throw new Error("Failed to upload file to Supabase: " + (error.message || "Unknown error"))
  }
};

// Fungsi untuk menambahkan musik ke database
export const addMusicToDatabase = async (musicData: {
  title: string;
  artist: string;
  genre: string;
  release_year: number;
  file_url: string;
  cover_url: string;
}): Promise<any> => {
    try {
      console.log('Data to add to database:', musicData);
      // Validasi data sebelum mengunggah
      if (
        !musicData.title ||
        !musicData.artist ||
        !musicData.release_year ||
        !musicData.file_url ||
        !musicData.cover_url
      ) {
        throw new Error('All fields (title, artist, release_year, file_url, cover_url) are required.');
      }
      if (isNaN(musicData.release_year)) {
        throw new Error('Release year must be a valid number.');
      }
  
      const urlRegex = /^(https?|ftp):\/\/[^\s]*$/i;
      if (!urlRegex.test(musicData.file_url)) {
        throw new Error('Invalid file URL.');
      }
      if (!urlRegex.test(musicData.cover_url)) {
        throw new Error('Invalid cover URL.');
      }
      console.log('Data to insert:', musicData);
      const { data, error } = await supabase
      .from('musikinaja') // Nama tabel
      .insert([musicData]); 

    if (error) {
      console.error('Error adding music to database:', error.message || error);
      throw new Error(error.message || 'Failed to add music to database');
    }

    console.log('Music added successfully:', data);
    return data;
  } catch (error: any) {
    console.error('Error in addMusicToDatabase:', error.message || error);
    throw new Error(error.message || 'Unexpected error occurred while adding music to database');
  }
};

// Fungsi untuk mengambil semua data musik
export const getAllMusicsFromDatabase = async () => {
  try {
    const { data, error } = await supabase.from('musikinaja').select('*'); // Mengambil semua kolom
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching musics from database:', error);
    throw error;
  }
};

// Fungsi untuk mengambil musik berdasarkan ID
export const getMusicById = async (id: string) => {
  try {
    const { data, error } = await supabase
      .from('musikinaja') // Nama tabel
      .select('*') // Mengambil semua kolom
      .eq('id', id) // Filter berdasarkan ID
      .single(); // Ambil satu hasil
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching music by ID:', error);
    throw error;
  }
};

// Fungsi untuk memperbarui data musik
export const updateMusicInDatabase = async (id: string, updates: Partial<{
  title: string;
  artist: string;
  genre: string;
  release_year: number;
  file_url: string;
  cover_url: string;
}>) => {
  try {
    const { data, error } = await supabase
      .from('musikinaja')
      .update(updates) // Data yang akan diperbarui
      .eq('id', id); // Filter berdasarkan ID musik
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating music in database:', error);
    throw error;
  }
};

// Fungsi untuk menghapus musik dari database
export const deleteMusicFromDatabase = async (id: string) => {
  try {
    const { data, error } = await supabase
      .from('musikinaja')
      .delete() // Operasi penghapusan
      .eq('id', id); // Filter berdasarkan ID musik
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error deleting music from database:', error);
    throw error;
  }
};
