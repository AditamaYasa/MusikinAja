import { 
  getFirestore, 
  doc, 
  getDoc, 
  updateDoc, 
  collection, 
  addDoc, 
  deleteDoc, 
  query, 
  where, 
  getDocs 
} from 'firebase/firestore';
import { db } from './FirebaseConfig'; // Pastikan file firebaseConfig.ts sudah benar
import { Music } from '../types/music';

/**
 * Ambil data musik berdasarkan ID
 * @param id ID dokumen musik
 * @returns Data musik dalam bentuk objek
 */
export const getMusicByIdFirebase = async (id: string): Promise<Music> => {
  try {
    const docRef = doc(db, 'musics', id); // Membuat referensi dokumen
    const docSnap = await getDoc(docRef); // Mengambil data dokumen
    if (!docSnap.exists()) {
      throw new Error(`Music with ID ${id} not found.`);
    }
    const data = docSnap.data();
    return {
      id: docSnap.id,
      title: data?.title || 'Unknown Title',
      artist: data?.artist || 'Unknown Artist',
      genre: data?.genre || 'Unknown Genre',
      releaseYear: data?.releaseYear ?? undefined,
    } as Music;
  } catch (error) {
    console.error('Error fetching music by ID:', error);
    throw error;
  }
};

/**
 * Perbarui data musik berdasarkan ID
 * @param id ID dokumen musik
 * @param data Data yang diperbarui
 */
export const updateMusicFirebase = async (id: string, data: Partial<Music>): Promise<void> => {
  try {
    const docRef = doc(db, 'musics', id); // Membuat referensi dokumen
    await updateDoc(docRef, data); // Memperbarui dokumen
  } catch (error) {
    console.error(`Error updating music with ID ${id}:`, error);
    throw error;
  }
};

/**
 * Tambahkan data musik baru
 * @param data Data musik yang akan ditambahkan
 * @returns ID dokumen yang baru dibuat
 */
export const addMusicFirebase = async (data: Music): Promise<string> => {
  try {
    const collectionRef = collection(db, 'musics'); // Membuat referensi koleksi
    const docRef = await addDoc(collectionRef, {
      title: data.title,
      artist: data.artist,
      genre: data.genre || null, // Simpan null jika genre tidak ada
      releaseYear: data.releaseYear || null, // Simpan null jika releaseYear tidak ada
    });
    return docRef.id; // Kembalikan ID dokumen
  } catch (error) {
    console.error('Error adding new music:', error);
    throw error;
  }
};

/**
 * Hapus data musik berdasarkan ID
 * @param id ID dokumen musik
 */
export const deleteMusicFirebase = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, 'musics', id); // Membuat referensi dokumen
    await deleteDoc(docRef); // Menghapus dokumen
  } catch (error) {
    console.error(`Error deleting music with ID ${id}:`, error);
    throw error;
  }
};

/**
 * Ambil semua data musik berdasarkan filter
 * @param field Field yang akan difilter
 * @param value Nilai untuk filter
 * @returns Array data musik
 */
export const getAllMusicByFieldFirebase = async (field: string, value: any): Promise<Music[]> => {
  try {
    const collectionRef = collection(db, 'musics'); // Membuat referensi koleksi
    const q = query(collectionRef, where(field, '==', value)); // Membuat query berdasarkan filter
    const querySnapshot = await getDocs(q); // Mengambil hasil query
    if (querySnapshot.empty) {
      console.warn(`No music found for ${field} = ${value}`);
      return [];
    }
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        title: data?.title || 'Unknown Title',
        artist: data?.artist || 'Unknown Artist',
        genre: data?.genre || 'Unknown Genre',
        releaseYear: data?.releaseYear ?? undefined,
      } as Music;
    });
  } catch (error) {
    console.error('Error fetching music by field:', error);
    throw error;
  }
};
