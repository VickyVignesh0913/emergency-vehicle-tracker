/* ============================================
   SMART EMERGENCY GREEN CORRIDOR SYSTEM
   Main JavaScript File
   ============================================ */

// Global Variables
let map;
let marker;
let directionsService;
let directionsRenderer;
let watchId = null;
let isEmergencyActive = false;
let currentPosition = null;
let database;

// ========== INITIALIZATION ==========

window.onload = async function() {
    try {
        console.log("Initializing Emergency Green Corridor System...");

        // Check if config is loaded
        if (!window.CONFIG) {
            throw new Error("Configuration not loaded. Make sure config.js is included.");
        }

        // Initialize Firebase
        firebase.initializeApp(CONFIG.firebase);
        database = firebase.database();
        console.log("✓ Firebase initialized successfully");

        // Load Google Maps API
        await loadGoogleMapsAPI();
        console.log("✓ Google Maps API loaded successfully");

        // Initialize map
        initMap();
        console.log("✓ Map initialized successfully");

        console.log("System ready! You can now use the emergency tracker.");
        
    } catch (error) {
        console.error("Initialization error:", error);
        alert("System initialization failed: " + error.message + "\nPlease check your API keys in config.js");
    }
};

// ========== MAP INITIALIZATION ==========

function initMap() {
    // Default center (India)
    const defaultCenter = { lat: 20.5937, lng: 78.9629 };
    
    // Create map
    map = new google.maps.Map(document.getElementById('map'), {
        center: defaultCenter,
        zoom: 6,
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: true,
        zoomControl: true
    });

    // Create ambulance marker
    marker = new google.maps.Marker({
        map: map,
        title: "Emergency Vehicle",
        animation: google.maps.Animation.DROP,
        icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: "#FF0000",
            fillOpacity: 1,
            strokeColor: "#FFFFFF",
            strokeWeight: 2
        }
    });

    // Initialize directions service
    directionsService = new google.maps.DirectionsService();
    directionsRenderer = new google.maps.DirectionsRenderer({
        suppressMarkers: false,
        polylineOptions: {
            strokeColor: "#ff0000",
            strokeWeight: 6
        }
    });
    directionsRenderer.setMap(map);

    console.log("Map initialized at default location");
}

// ========== EMERGENCY MODE FUNCTIONS ==========

function startEmergency() {
    if (!navigator.geolocation) {
        alert("Geolocation is not supported by this browser.");
        return;
    }

    isEmergencyActive = true;
    
    // Update UI
    document.getElementById('status').textContent = 'Active 🚨';
    document.getElementById('status').className = 'value active';
    document.getElementById('startBtn').style.display = 'none';
    document.getElementById('stopBtn').style.display = 'block';
    
    const options = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
    };

    // Start watching position
    watchId = navigator.geolocation.watchPosition(
        updateLocation,
        handleLocationError,
        options
    );

    alert("✓ Emergency mode activated!\nGPS tracking started.\nTraffic signals will turn green as you approach.");
    console.log("Emergency mode started");
}

function stopEmergency() {
    if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
    }

    isEmergencyActive = false;
    
    // Update UI
    document.getElementById('status').textContent = 'Inactive';
    document.getElementById('status').className = 'value inactive';
    document.getElementById('startBtn').style.display = 'block';
    document.getElementById('stopBtn').style.display = 'none';

    // Update Firebase
    database.ref('ambulance/location').update({
        active: false,
        timestamp: Date.now()
    });

    alert("Emergency mode deactivated.");
    console.log("Emergency mode stopped");
}

function updateLocation(position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    const speed = position.coords.speed || 0;
    
    currentPosition = { lat: lat, lng: lon };

    // Update UI
    document.getElementById('latitude').textContent = lat.toFixed(6);
    document.getElementById('longitude').textContent = lon.toFixed(6);
    document.getElementById('speed').textContent = (speed * 3.6).toFixed(1) + ' km/h';
    
    const now = new Date();
    document.getElementById('lastUpdate').textContent = now.toLocaleTimeString();

    // Update Firebase
    database.ref('ambulance/location').set({
        lat: lat,
        lon: lon,
        speed: speed,
        timestamp: Date.now(),
        active: true
    }).then(() => {
        console.log("Location updated in Firebase:", lat, lon);
    }).catch((error) => {
        console.error("Firebase update error:", error);
    });

    // Update map
    const pos = { lat: lat, lng: lon };
    map.setCenter(pos);
    marker.setPosition(pos);
    
    if (map.getZoom() < 15) {
        map.setZoom(15);
    }
}

function handleLocationError(error) {
    let errorMsg = '';
    switch(error.code) {
        case error.PERMISSION_DENIED:
            errorMsg = "Location access denied. Please enable location permissions in your browser settings.";
            break;
        case error.POSITION_UNAVAILABLE:
            errorMsg = "Location information unavailable. Please check your GPS/internet connection.";
            break;
        case error.TIMEOUT:
            errorMsg = "Location request timed out. Please try again.";
            break;
        default:
            errorMsg = "Unknown error occurred while getting location.";
    }
    console.error('Geolocation error:', errorMsg);
    alert(errorMsg);
}

// ========== HOSPITAL SEARCH FUNCTIONS ==========

function findHospitals() {
    if (!currentPosition) {
        // Try to get current position first
        navigator.geolocation.getCurrentPosition(function(position) {
            currentPosition = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };
            map.setCenter(currentPosition);
            map.setZoom(13);
            searchNearbyHospitals();
        }, function(error) {
            alert("Unable to get current location. Please start emergency mode first or enable location access.");
        });
    } else {
        searchNearbyHospitals();
    }
}

function searchNearbyHospitals() {
    const location = new google.maps.LatLng(currentPosition.lat, currentPosition.lng);

    const request = {
        location: location,
        radius: 5000, // 5km radius
        type: ['hospital'],
        keyword: 'emergency'
    };

    const service = new google.maps.places.PlacesService(map);
    service.nearbySearch(request, function(results, status) {
        if (status === google.maps.places.PlacesServiceStatus.OK) {
            console.log("Found", results.length, "hospitals nearby");
            displayHospitals(results);
        } else {
            console.error("Hospital search failed:", status);
            alert("No hospitals found nearby. Status: " + status + "\nTry zooming in or moving to a different location.");
        }
    });
}

function displayHospitals(results) {
    const listDiv = document.getElementById('hospitalList');
    listDiv.style.display = 'block';
    listDiv.innerHTML = '<strong>📍 Nearby Hospitals (Within 5km):</strong><br><br>';

    // Show top 5 hospitals
    results.slice(0, 5).forEach((place, index) => {
        const distance = calculateDistance(
            currentPosition.lat,
            currentPosition.lng,
            place.geometry.location.lat(),
            place.geometry.location.lng()
        );

        const item = document.createElement('div');
        item.className = 'hospital-item';
        item.innerHTML = `
            <strong>${index + 1}. ${place.name}</strong>
            <div class="address">${place.vicinity}</div>
            <div class="rating">Rating: ${place.rating || 'N/A'} ⭐</div>
            <div class="distance">Distance: ${distance.toFixed(2)} km</div>
        `;
        item.onclick = () => selectHospital(place);
        listDiv.appendChild(item);
    });
}

function selectHospital(hospital) {
    const hospitalName = hospital.name;
    const confirmed = confirm(`Navigate to ${hospitalName}?\n\nThis will:\n✓ Show route on map\n✓ Calculate ETA\n✓ Notify hospital of your arrival`);
    
    if (confirmed) {
        // Store selected hospital in Firebase
        database.ref('ambulance/destination').set({
            name: hospitalName,
            lat: hospital.geometry.location.lat(),
            lon: hospital.geometry.location.lng(),
            timestamp: Date.now()
        });

        // Show route on map
        showRoute(hospital.geometry.location);
        
        alert(`✓ Route set to ${hospitalName}\n✓ Hospital will be notified\n✓ Traffic signals along route will turn green`);
        console.log("Hospital selected:", hospitalName);
    }
}

function showRoute(destination) {
    if (!currentPosition) {
        alert("Current position not available. Please start emergency mode first.");
        return;
    }

    const origin = new google.maps.LatLng(currentPosition.lat, currentPosition.lng);

    const request = {
        origin: origin,
        destination: destination,
        travelMode: google.maps.TravelMode.DRIVING
    };

    directionsService.route(request, function(result, status) {
        if (status === 'OK') {
            directionsRenderer.setDirections(result);
            const route = result.routes[0];
            const distance = route.legs[0].distance.text;
            const duration = route.legs[0].duration.text;
            console.log(`Route calculated: ${distance}, ETA: ${duration}`);
            
            // Show route info
            alert(`Route Information:\n📍 Distance: ${distance}\n⏱️ ETA: ${duration}\n\nFollow the red line on the map.`);
        } else {
            console.error('Directions request failed:', status);
            alert('Could not display route: ' + status);
        }
    });
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// ========== SOS SYSTEM FOR DRIVERS ==========

function sendSOS() {
    if (!navigator.geolocation) {
        alert("Geolocation not supported. Cannot send SOS.");
        return;
    }

    // Get current location
    navigator.geolocation.getCurrentPosition(
        function(position) {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            // Show confirmation dialog
            const situation = prompt(
                "🚨 EMERGENCY SOS ALERT\n\nDescribe your situation:\n(e.g., 'Heavy traffic blocking ambulance', 'Road accident', 'Vehicle breakdown')",
                "Heavy traffic - need immediate police assistance"
            );
            
            if (situation && situation.trim() !== "") {
                processSOS(lat, lon, situation);
            } else {
                alert("SOS cancelled - no description provided.");
            }
        },
        function(error) {
            alert("Unable to get location for SOS.\nPlease enable GPS and try again.");
        },
        { enableHighAccuracy: true, timeout: 10000 }
    );
}

function processSOS(lat, lon, situation) {
    const timestamp = new Date();
    const sosId = "SOS_" + Date.now();
    
    // Prepare SOS data
    const sosData = {
        id: sosId,
        location: {
            latitude: lat,
            longitude: lon
        },
        situation: situation,
        timestamp: timestamp.toISOString(),
        status: "ACTIVE",
        reportedBy: "Driver",
        priority: "HIGH",
        address: "Getting address..."
    };
    
    // Save to Firebase
    database.ref('sos_alerts/' + sosId).set(sosData)
        .then(() => {
            console.log("SOS sent successfully:",
