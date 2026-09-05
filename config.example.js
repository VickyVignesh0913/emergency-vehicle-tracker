// Configuration file for API keys
//
// 1. Copy this file to `config.js`
// 2. Replace the placeholder values with your real keys
// 3. `config.js` is in `.gitignore` — never commit real keys
//
// `config.js` exposes the same `CONFIG` object + `loadGoogleMapsAPI()` function
// that the rest of the app expects.

const CONFIG = {
    // Firebase — Firebase Console → Project Settings → Your apps
    firebase: {
        apiKey: "YOUR_FIREBASE_API_KEY_HERE",
        authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
        databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
        projectId: "YOUR_PROJECT_ID",
        storageBucket: "YOUR_PROJECT_ID.appspot.com",
        messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
        appId: "YOUR_FIREBASE_APP_ID"
    },

    // Google Maps JS API — Google Cloud Console → APIs & Services → Credentials
    googleMapsApiKey: "YOUR_GOOGLE_MAPS_API_KEY_HERE"
};

// Loads the Google Maps JS API dynamically, with a Promise wrapper.
function loadGoogleMapsAPI() {
    return new Promise((resolve, reject) => {
        if (window.google && window.google.maps) {
            console.log("Google Maps already loaded");
            resolve();
            return;
        }

        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${CONFIG.googleMapsApiKey}&libraries=places`;
        script.async = true;
        script.defer = true;

        script.onload = () => {
            console.log("Google Maps API loaded successfully");
            resolve();
        };

        script.onerror = () => {
            console.error("Failed to load Google Maps API");
            reject(new Error('Failed to load Google Maps API. Check your API key.'));
        };

        document.head.appendChild(script);
    });
}

window.CONFIG = CONFIG;
window.loadGoogleMapsAPI = loadGoogleMapsAPI;

console.log("Config file loaded");