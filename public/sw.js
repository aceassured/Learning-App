const CACHE_NAME = 'learning-app-v1';
const urlsToCache = [
  '/',
  '/login',
  '/register',
  '/home',
  '/forum',
  '/progress',
  '/settings',
  '/manifest.json',
  // Add other static assets as needed
];

// Install service worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        return fetch(event.request).then((response) => {
          // Check if we received a valid response
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          // Clone the response
          const responseToCache = response.clone();

          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(event.request, responseToCache);
            });

          return response;
        }).catch(() => {
          // Return offline page for navigation requests when cache miss
          if (event.request.mode === 'navigate') {
            return caches.match('/');
          }
        });
      })
  );
});

// Activate service worker
self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];

  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Background sync for offline quiz submissions
self.addEventListener('sync', (event) => {
  if (event.tag === 'quiz-submission') {
    event.waitUntil(syncQuizSubmissions());
  }
});

async function syncQuizSubmissions() {
  // Get pending quiz submissions from IndexedDB
  const pendingSubmissions = await getPendingSubmissions();
  
  for (const submission of pendingSubmissions) {
    try {
      const response = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${submission.token}`
        },
        body: JSON.stringify(submission.data)
      });
      
      if (response.ok) {
        // Remove from pending submissions
        await removePendingSubmission(submission.id);
      }
    } catch (error) {
      console.error('Failed to sync quiz submission:', error);
    }
  }
}

// Helper functions for IndexedDB operations
async function getPendingSubmissions() {
  return new Promise((resolve) => {
    const request = indexedDB.open('learning-app-db', 1);
    
    request.onsuccess = (event) => {
      const db = event.target.result;
      const transaction = db.transaction(['pendingSubmissions'], 'readonly');
      const store = transaction.objectStore('pendingSubmissions');
      const getAllRequest = store.getAll();
      
      getAllRequest.onsuccess = () => {
        resolve(getAllRequest.result);
      };
    };
    
    request.onerror = () => resolve([]);
  });
}

async function removePendingSubmission(id) {
  return new Promise((resolve) => {
    const request = indexedDB.open('learning-app-db', 1);
    
    request.onsuccess = (event) => {
      const db = event.target.result;
      const transaction = db.transaction(['pendingSubmissions'], 'readwrite');
      const store = transaction.objectStore('pendingSubmissions');
      const deleteRequest = store.delete(id);
      
      deleteRequest.onsuccess = () => resolve();
    };
    
    request.onerror = () => resolve();
  });
}
