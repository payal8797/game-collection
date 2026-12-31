import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, signInAnonymously } from 'firebase/auth';
import { connectDatabaseEmulator, getDatabase } from 'firebase/database';

// These values are public by design. Access is controlled by database.rules.json.
const app = initializeApp({
  apiKey: 'AIzaSyAnYgCwjXoxx9-c3S65cP5cspLKX7FTJFw',
  authDomain: 'game-collection-1.firebaseapp.com',
  databaseURL: 'https://game-collection-1-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'game-collection-1',
  appId: '1:1039800187559:web:02f0c961d4ee90c3c6f982',
});

export const db = getDatabase(app);
const auth = getAuth(app);

// Lets tests run against local copies of both services.
if (import.meta.env.VITE_FIREBASE_EMULATOR) {
  connectDatabaseEmulator(db, 'localhost', 9000);
  connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
}

/** Signs in without an account. The same browser keeps the same id. */
export const signIn = async (): Promise<string> => {
  await auth.authStateReady();
  const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
  return user.uid;
};
