import { getApps, initializeApp } from "firebase/app";

// web config from the firebase console
// owner: jonah
// this is the public client config, not a secret key
// analytics is left out. we only need sign-in

const firebaseConfig = {
  apiKey: "AIzaSyBWyhPpBudwXHcFuVwBJ7phX36VH9DTtJo",
  authDomain: "mediarank-978a7.firebaseapp.com",
  projectId: "mediarank-978a7",
  storageBucket: "mediarank-978a7.firebasestorage.app",
  messagingSenderId: "291796696125",
  appId: "1:291796696125:web:8f73cfba6c3ab205b17e54",
};

export default function getFirebaseApp() {
  if (getApps().length > 0) {
    return getApps()[0];
  }
  return initializeApp(firebaseConfig);
}
