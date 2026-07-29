import { db, isDemoMode } from "../firebaseConfig";
import { collection, doc, setDoc } from "firebase/firestore";

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  category: string;
  mood: string;
  waterIntake?: number;
  sleepQuality?: number;
  skinSatisfaction?: number;
  deepBreathingCount?: number;
  createdAt: string;
  clientEmail?: string;
  synced: boolean;
}

const DB_NAME = "LYSF_JournalDB";
const STORE_NAME = "journal_entries";
const DB_VERSION = 1;

let dbInstance: IDBDatabase | null = null;

// Initialize IndexedDB
export const initJournalDb = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (dbInstance) {
      resolve(dbInstance);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => {
      console.error("IndexedDB can't be opened:", event);
      reject(new Error("IndexedDB validation or structural error"));
    };

    request.onsuccess = (event) => {
      dbInstance = (event.target as IDBOpenDBRequest).result;
      resolve(dbInstance);
    };

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
  });
};

// Get All Local Entries
export const getLocalJournalEntries = async (): Promise<JournalEntry[]> => {
  const database = await initJournalDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      resolve(request.result || []);
    };

    request.onerror = () => {
      reject(new Error("Local journal records loading failed."));
    };
  });
};

// Save (Add/Update) Local Entry
export const saveLocalJournalEntry = async (entry: JournalEntry): Promise<void> => {
  const database = await initJournalDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(entry);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(new Error("Failed to write to local storage memory."));
    };
  });
};

// Delete Local Entry
export const deleteLocalJournalEntry = async (id: string): Promise<void> => {
  const database = await initJournalDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(new Error("Failed to delete local journal record."));
    };
  });
};

// Fetch Unsynced Entries
export const getUnsyncedJournalEntries = async (): Promise<JournalEntry[]> => {
  const entries = await getLocalJournalEntries();
  return entries.filter(e => !e.synced);
};

// Perform Synchronization with Firebase Firestore
export const syncJournalEntriesToFirebase = async (onSyncStatusChange?: (status: string) => void): Promise<{ success: boolean; syncedCount: number }> => {
  if (isDemoMode) {
    if (onSyncStatusChange) onSyncStatusChange("Çevrimdışı/Demo modunda çalışılıyor. Eşitleme pas geçildi.");
    return { success: true, syncedCount: 0 };
  }

  if (!navigator.onLine) {
    if (onSyncStatusChange) onSyncStatusChange("İnternet bağlantısı yok. Bağlantı beklenecek.");
    return { success: false, syncedCount: 0 };
  }

  try {
    const unsynced = await getUnsyncedJournalEntries();
    if (unsynced.length === 0) {
      if (onSyncStatusChange) onSyncStatusChange("Tüm günlük girişleri sunucu ile senkronize durumda.");
      return { success: true, syncedCount: 0 };
    }

    if (onSyncStatusChange) onSyncStatusChange(`${unsynced.length} adet yeni günlük kaydı Firebase'e eşitleniyor...`);

    let count = 0;
    for (const entry of unsynced) {
      try {
        // We prepare a clean JSON payload avoiding any IndexedDB proxy state
        const payload = {
          id: entry.id,
          title: entry.title,
          content: entry.content,
          category: entry.category,
          mood: entry.mood,
          waterIntake: entry.waterIntake || 0,
          sleepQuality: entry.sleepQuality || 0,
          skinSatisfaction: entry.skinSatisfaction || 0,
          deepBreathingCount: entry.deepBreathingCount || 0,
          createdAt: entry.createdAt,
          clientEmail: entry.clientEmail || ""
        };

        // Write directly to cloud Firestore
        await setDoc(doc(db, "journal_entries", entry.id), payload);
        
        // Mark as synced inside IndexedDB
        entry.synced = true;
        await saveLocalJournalEntry(entry);
        count++;
      } catch (err) {
        console.error("Single entry sync failed:", entry.id, err);
      }
    }

    if (onSyncStatusChange) {
      if (count > 0) {
        onSyncStatusChange(`${count} adet günlük girişi başarıyla buluta eşitlendi!`);
      } else {
        onSyncStatusChange("Eşitleme sırasında bazı kayıtlar işlenemedi.");
      }
    }

    return { success: true, syncedCount: count };
  } catch (error) {
    console.error("General background sync process failed:", error);
    if (onSyncStatusChange) onSyncStatusChange("Yedekleme ve eşitleme işlemi başarısız oldu.");
    return { success: false, syncedCount: 0 };
  }
};
