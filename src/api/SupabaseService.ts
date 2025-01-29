import { supabase } from '../services/SupabaseClient';

// Tambah metadata musik ke tabel musics
export const addMusic = async (musicData: any) => {
  const { data, error } = await supabase.from('musikinaja').insert([musicData]);
  if (error) throw error;
  return data;
};

// Upload file musik ke Supabase Storage
export const uploadMusicFile = async (file: any, filePath: string) => {
  // Konversi URI menjadi Blob
  const response = await fetch(file.uri);
  const fileBlob = await response.blob();

  // Upload ke Supabase Storage
  const { data, error } = await supabase.storage
    .from('musikinAja') // Nama bucket storage
    .upload(filePath, fileBlob, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) throw error;
  return data; // Informasi file yang diupload
};

// Baca semua data musik
export const getAllMusics = async () => {
  const { data, error } = await supabase.from('musikinaja').select('*');
  if (error) throw error;
  return data;
};

// Baca detail musik berdasarkan ID
export const getMusicById = async (id: string) => {
  const { data, error } = await supabase
    .from('musikinaja')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
};

// Perbarui data musik
export const updateMusic = async (id: string, updatedData: any) => {
  const { data, error } = await supabase
    .from('musikinaja')
    .update(updatedData)
    .eq('id', id);
  if (error) throw error;
  return data;
};

// Hapus data musik
export const deleteMusic = async (id: string) => {
  const { error } = await supabase.from('musikinaja').delete().eq('id', id);
  if (error) throw error;
};

export const getUserProfile = async (id: string) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .single(); // Ambil satu baris

  if (error) {
    if (error.message.includes('Row not found')) {
      return null; // Tidak ditemukan
    }
    throw error; // Error lain
  }
  return data;
};

export const addUserToSupabase = async (user: {
  id: string;
  displayName: string | null;
  email: string | null;
  photoUrl: string | null;
}) => {
  const { data, error } = await supabase.from('users').insert([user]);

  if (error) {
    throw error; // Lempar error jika ada masalah
  }
  return data;
};


