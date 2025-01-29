export type RootTabParamList = {
    MusikinAja: undefined;  // Tidak ada parameter untuk Home
    AddMusic: undefined;  // Tidak ada parameter untuk AddMusic
    Profile: undefined;  // Tidak ada parameter untuk Profile
  };
  
  export type RootStackParamList = {
    MusikinAja: undefined;  // Tidak ada parameter untuk Home
    Login : undefined;
    Register: undefined;
    BottomTabs: {
      screen: string; // Tambahkan screen untuk mendukung navigasi layar dalam BottomTabs
    };
    AddMusic: undefined;  // Tidak ada parameter untuk AddMusic
    Profile: undefined;  // Tidak ada parameter untuk Profile
    DetailMusic: { id: string };  // Parameter id untuk DetailMusic
    EditMusic: { id: string };  // Parameter id untuk EditMusic
    PlayingNow: {id: string}
    
  };
  