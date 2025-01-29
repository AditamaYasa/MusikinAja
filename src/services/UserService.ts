import { supabase } from '../services/SupabaseClient';

// Fungsi untuk menambahkan pengguna ke database
export const addUserToDatabase = async (email: string, displayName: string) => {
  try {
    const { data, error } = await supabase
      .from('users') // Nama tabel di Supabase
      .insert([{ email, displayName }]); // Data yang akan dimasukkan
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error adding user to database:', error);
    throw error;
  }
};

// Fungsi untuk mengambil data pengguna berdasarkan email
export const getUserFromDatabase = async (email: string) => {
  try {
    const { data, error } = await supabase
      .from('users') // Nama tabel di Supabase
      .select('*')
      .eq('email', email)
      .maybeSingle();  // Filter berdasarkan email
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching user data:', error);
    throw error;
  }
};

// Fungsi untuk memperbarui data pengguna
export const updateUserInDatabase = async (email: string, updates: object) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .update(updates) // Data yang akan diperbarui
      .eq('email', email); // Filter berdasarkan email
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating user in database:', error);
    throw error;
  }
};

// Fungsi untuk menghapus pengguna dari database
export const deleteUserFromDatabase = async (email: string) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .delete() // Operasi penghapusan
      .eq('email', email); // Filter berdasarkan email
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error deleting user from database:', error);
    throw error;
  }
};

