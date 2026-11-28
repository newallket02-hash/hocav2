import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import * as FirebaseAuth from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { FIREBASE_CONFIG } from './config';

const fapp = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);

// getReactNativePersistence chỉ có trong bản react-native của firebase/auth
// (Metro tự chọn), nên không có trong kiểu TypeScript mặc định của bản web.
const rnPersistence = (FirebaseAuth as any).getReactNativePersistence as
  | ((storage: typeof AsyncStorage) => FirebaseAuth.Persistence)
  | undefined;

export const auth =
  Platform.OS !== 'web' && rnPersistence
    ? FirebaseAuth.initializeAuth(fapp, { persistence: rnPersistence(AsyncStorage) })
    : FirebaseAuth.getAuth(fapp);

export const db = getFirestore(fapp);
