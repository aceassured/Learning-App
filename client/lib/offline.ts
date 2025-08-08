// IndexedDB utilities for offline functionality

const DB_NAME = 'learning-app-db';
const DB_VERSION = 1;
const STORE_NAME = 'pendingSubmissions';

// Initialize IndexedDB
export function initializeDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject(request.error);
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
  });
}

// Store quiz submission for later sync
export async function storePendingSubmission(submissionData: any, token: string): Promise<void> {
  const db = await initializeDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    const submission = {
      data: submissionData,
      token: token,
      timestamp: Date.now(),
    };
    
    const request = store.add(submission);
    
    request.onsuccess = () => {
      resolve();
    };
    
    request.onerror = () => {
      reject(request.error);
    };
  });
}

// Get all pending submissions
export async function getPendingSubmissions(): Promise<any[]> {
  const db = await initializeDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();
    
    request.onsuccess = () => {
      resolve(request.result);
    };
    
    request.onerror = () => {
      reject(request.error);
    };
  });
}

// Remove pending submission after successful sync
export async function removePendingSubmission(id: number): Promise<void> {
  const db = await initializeDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);
    
    request.onsuccess = () => {
      resolve();
    };
    
    request.onerror = () => {
      reject(request.error);
    };
  });
}

// Check if user is online
export function isOnline(): boolean {
  return navigator.onLine;
}

// Register for background sync (if supported)
export async function registerBackgroundSync(tag: string): Promise<void> {
  if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
    const registration = await navigator.serviceWorker.ready;
    await registration.sync.register(tag);
  }
}

// Store quiz history for offline viewing
export async function storeQuizHistory(quizData: any): Promise<void> {
  const db = await initializeDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['quizHistory'], 'readwrite');
    
    // Create store if it doesn't exist (though this should be done in upgrade)
    let store;
    try {
      store = transaction.objectStore('quizHistory');
    } catch (error) {
      // Store doesn't exist, create it
      const db = transaction.db;
      store = db.createObjectStore('quizHistory', { keyPath: 'id', autoIncrement: true });
    }
    
    const request = store.put(quizData);
    
    request.onsuccess = () => {
      resolve();
    };
    
    request.onerror = () => {
      reject(request.error);
    };
  });
}

// Cache management
export function clearCache(): Promise<void> {
  return caches.delete('learning-app-v1');
}

export async function updateCache(): Promise<void> {
  if ('serviceWorker' in navigator) {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration) {
      registration.update();
    }
  }
}
