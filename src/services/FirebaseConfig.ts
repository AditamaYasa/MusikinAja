import { initializeApp } from "firebase/app";
import { getAuth, setPersistence, inMemoryPersistence} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBIv1pth7Wcn4Ldb1VHV2vSucdbLISj6LM",
  authDomain: "project-uas-ecd15.firebaseapp.com",
  projectId: "project-uas-ecd15",
  storageBucket: "project-uas-ecd15.firebasestorage.app",
  messagingSenderId: "634544532152",
  appId: "1:634544532152:web:407b6b4f83b8b5ebc4e24d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

setPersistence(auth, inMemoryPersistence).catch((error) => {
  console.error("Error setting persistence:", error);
});
export { auth };
