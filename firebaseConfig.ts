
import * as firebase from "firebase/app";
import { 
  getFirestore, 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager,
  getDocFromServer,
  doc,
  collection,
  addDoc
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import firebaseAppletConfig from "./firebase-applet-config.json";

// --- ERROR HANDLING SPEC ---
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

const safeStringify = (obj: any): string => {
  const cache = new Set();
  return JSON.stringify(obj, (key, value) => {
    if (typeof value === "object" && value !== null) {
      if (cache.has(value)) {
        return "[Circular]";
      }
      cache.add(value);
    }
    return value;
  });
};

export const handleFirestoreError = (error: unknown, operationType: OperationType, path: string | null) => {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo: auth?.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId || "",
        displayName: provider.displayName || "",
        email: provider.email || "",
        photoUrl: provider.photoURL || ""
      })) || []
    },
    operationType,
    path
  };
  
  let jsonError = "";
  try {
    jsonError = safeStringify(errInfo);
  } catch (e) {
    jsonError = JSON.stringify({
      error: errInfo.error || "Unknown Firestore Error",
      operationType,
      path
    });
  }
  
  console.error('Firestore Error: ', jsonError);
  
  if (!isDemoMode && db) {
    addDoc(collection(db, 'systemErrors'), {
      ...errInfo,
      timestamp: new Date().toISOString()
    }).catch(e => console.error('Failed to log error to Firestore:', e));
  }
  
  throw new Error(jsonError);
};

// --- ENVIRONMENT VARIABLES ---
// Firebase configuration is loaded from firebase-applet-config.json or environment variables.
// If these are missing, the app defaults to "Demo Mode".

const firebaseConfig = {
  apiKey: firebaseAppletConfig.apiKey || import.meta.env.VITE_FIREBASE_API_KEY || "DEMO_MODE",
  authDomain: firebaseAppletConfig.authDomain || import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "DEMO_MODE",
  projectId: firebaseAppletConfig.projectId || import.meta.env.VITE_FIREBASE_PROJECT_ID || "DEMO_MODE",
  storageBucket: firebaseAppletConfig.storageBucket || import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "DEMO_MODE",
  messagingSenderId: firebaseAppletConfig.messagingSenderId || import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "DEMO_MODE",
  appId: firebaseAppletConfig.appId || import.meta.env.VITE_FIREBASE_APP_ID || "DEMO_MODE"
};

// ---------------------------------------------------------

// System stays in Demo Mode if API Key is missing or set to "DEMO_MODE".
export let isDemoMode = !firebaseAppletConfig.apiKey || firebaseAppletConfig.apiKey === "DEMO_MODE" || firebaseAppletConfig.apiKey.includes("BURAYA_API_KEY") || firebaseAppletConfig.apiKey.includes("TODO_KEYHERE");

let app;
let db: any = null;
let auth: any = null;

if (!isDemoMode) {
  try {
    app = firebase.initializeApp(firebaseConfig);
    
    try {
      // Modern Offline Persistence (Multi-Tab Support)
      db = initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager()
        })
      }, (firebaseAppletConfig as any).firestoreDatabaseId || '(default)');
    } catch (firestoreError) {
      console.warn("Persistent cache failed, falling back to memory cache:", firestoreError);
      db = getFirestore(app, (firebaseAppletConfig as any).firestoreDatabaseId || '(default)');
    }

    auth = getAuth(app);

    // Connection Test
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'systemConfig', 'connection-test'));
      } catch (error) {
        // Silent fail for connection test
      }
    };
    testConnection();
  } catch (error) {
    console.error("Firebase Initialization Error:", error);
    isDemoMode = true; 
  }
}

export { db, auth, app };
