// Configuration file for API keys
// Replace the placeholder values with your actual API keys

const CONFIG = {
    // Firebase Configuration
    // Get these from Firebase Console > Project Settings > Your apps
    firebase: {
        apiKey: "YOUR_FIREBASE_API_KEY_HERE",
        authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
        databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
        projectId: "YOUR_PROJECT_ID",
        storageBucket: "YOUR_PROJECT_ID.appspot.com",
        messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
        appId: "YOUR_FIREBASE_APP_ID"
    },
    
    // Google Maps API Key
    // Get this from Google Cloud Console > APIs & Services > Credentials
    googleMapsApiKey: "YOUR_GOOGLE_MAPS_API_KEY_HERE"
};

// Function to load Google Maps API dynamically
function loadGoogleMapsAPI() {
    return new Promise((resolve, reject) => {
        // Check if Google Maps is already loaded
        if (window.google && window.google.maps) {
            console.log("Google Maps already loaded");
            resolve();
            return;
        }

        // Create script element to load Google Maps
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

// Make config available globally
window.CONFIG = CONFIG;
window.loadGoogleMapsAPI = loadGoogleMapsAPI;

console.log("Config file loaded");
