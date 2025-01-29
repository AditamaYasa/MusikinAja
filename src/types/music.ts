export interface Music {
    id: string;
    title: string;
    artist: string;
    genre?: string;
    release_year?: number;
    file_url: string; // URL file musik di Supabase Storage
    cover_url?: string; // URL gambar cover (opsional)
    duration?: number;
}
