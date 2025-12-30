// Service Worker for ARTN LABS - Progressive Web App

const CACHE_NAME = 'artn-labs-v1.0.0';
const STATIC_CACHE_NAME = 'artn-labs-static-v1.0.0';
const DYNAMIC_CACHE_NAME = 'artn-labs-dynamic-v1.0.0';

// URLs to cache on install
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/about.html',
  '/services.html',
  '/features.html',
  '/marketplace.html',
  '/blog.html',
  '/contact.html',
  '/faq.html',
  '/privacy-policy.html',
  '/terms-conditions.html',
  '/assets/css/main.css',
  '/assets/css/animations.css',
  '/assets/js/main.js',
  '/assets/js/animations.js',
  '/assets/js/lead-form.js',
  '/config/social-config.js',
  '/assets/images/logo.jpg',
  '/assets/images/owner.jpg',
  '/assets/images/hero.jpg',
  '/manifest.json',
  '/sitemap.xml',
  '/robots.txt'
];

// Fonts to cache
const FONTS = [
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@300;400;500;600;700&display=swap'
];

// Firebase SDKs
const FIREBASE_ASSETS = [
  'https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore-compat.js',
  'https://www.gstatic.com/firebasejs/9.22.0/firebase-auth-compat.js'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installing...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Caching static assets');
        return cache.addAll([...STATIC_ASSETS, ...FONTS, ...FIREBASE_ASSETS]);
      })
      .then(() => {
        console.log('[Service Worker] Installation complete');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('[Service Worker] Installation failed:', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activating...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== STATIC_CACHE_NAME && cacheName !== DYNAMIC_CACHE_NAME) {
            console.log('[Service Worker] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
    .then(() => {
      console.log('[Service Worker] Activation complete');
      return self.clients.claim();
    })
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // Skip non-GET requests and Chrome extensions
  if (event.request.method !== 'GET' || url.protocol === 'chrome-extension:') {
    return;
  }
  
  // Skip Firebase SDKs - always fetch from network
  if (FIREBASE_ASSETS.some(asset => event.request.url.includes(asset))) {
    event.respondWith(fetch(event.request));
    return;
  }
  
  // For blog posts, use network-first strategy
  if (url.pathname.startsWith('/blog-post.html') || url.pathname.includes('blog/slug')) {
    event.respondWith(networkFirstStrategy(event.request));
    return;
  }
  
  // For static assets, use cache-first strategy
  if (STATIC_ASSETS.some(asset => event.request.url.includes(asset)) || 
      FONTS.some(font => event.request.url.includes(font))) {
    event.respondWith(cacheFirstStrategy(event.request));
    return;
  }
  
  // For everything else, use stale-while-revalidate strategy
  event.respondWith(staleWhileRevalidateStrategy(event.request));
});

// Cache First Strategy
async function cacheFirstStrategy(request) {
  const cache = await caches.open(STATIC_CACHE_NAME);
  const cachedResponse = await cache.match(request);
  
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    const networkResponse = await fetch(request);
    
    // Cache the new response if successful
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    // If both cache and network fail, return offline page
    return caches.match('/offline.html');
  }
}

// Network First Strategy
async function networkFirstStrategy(request) {
  const dynamicCache = await caches.open(DYNAMIC_CACHE_NAME);
  
  try {
    const networkResponse = await fetch(request);
    
    // Cache the successful response
    if (networkResponse.ok) {
      dynamicCache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    // If network fails, try cache
    const cachedResponse = await dynamicCache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return offline page if both fail
    return caches.match('/offline.html');
  }
}

// Stale While Revalidate Strategy
async function staleWhileRevalidateStrategy(request) {
  const cache = await caches.open(DYNAMIC_CACHE_NAME);
  const cachedResponse = await cache.match(request);
  
  // Return cached response immediately
  if (cachedResponse) {
    // Update cache in background
    fetch(request)
      .then((networkResponse) => {
        if (networkResponse.ok) {
          cache.put(request, networkResponse.clone());
        }
      })
      .catch(() => {
        // Ignore fetch errors for background update
      });
    
    return cachedResponse;
  }
  
  // If not in cache, fetch from network
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    // If network fails, return offline page
    return caches.match('/offline.html');
  }
}

// Background sync for failed requests
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-leads') {
    console.log('[Service Worker] Background sync for leads');
    event.waitUntil(syncLeads());
  }
});

// Sync leads when back online
async function syncLeads() {
  const leads = await getPendingLeads();
  
  for (const lead of leads) {
    try {
      await sendLeadToServer(lead);
      await markLeadAsSynced(lead.id);
    } catch (error) {
      console.error('[Service Worker] Failed to sync lead:', error);
    }
  }
}

// Get pending leads from IndexedDB
async function getPendingLeads() {
  // This would interface with your IndexedDB
  return [];
}

// Send lead to server
async function sendLeadToServer(lead) {
  const response = await fetch('/api/leads', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(lead),
  });
  
  if (!response.ok) {
    throw new Error('Failed to send lead');
  }
  
  return response.json();
}

// Mark lead as synced in IndexedDB
async function markLeadAsSynced(leadId) {
  // Implementation would update IndexedDB
}

// Push notification event
self.addEventListener('push', (event) => {
  console.log('[Service Worker] Push received');
  
  const options = {
    body: event.data ? event.data.text() : 'New update from ARTN LABS',
    icon: '/assets/images/logo.jpg',
    badge: '/assets/images/logo-badge.jpg',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'Explore',
        icon: '/assets/images/explore-icon.jpg'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/assets/images/close-icon.jpg'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('ARTN LABS', options)
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  console.log('[Service Worker] Notification click received');
  
  event.notification.close();
  
  if (event.action === 'close') {
    return;
  }
  
  event.waitUntil(
    clients.matchAll({ type: 'window' })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url === '/' && 'focus' in client) {
            return client.focus();
          }
        }
        
        if (clients.openWindow) {
          return clients.openWindow('/');
        }
      })
  );
});