# 🚑 Emergency Vehicle Tracker — Smart Green Corridor

A browser-based prototype that turns an ambulance driver's phone into a live
location beacon: start emergency mode → GPS tracking → nearest hospital search
→ SOS alert to nearby police. Built as a single-page web app with **Firebase
Realtime Database** for state and **Google Maps JS API** for the map.

> ⚠️ **Status: prototype.** This is a UI/UX + integration demo, not a
> production emergency-response system. The "traffic signals will turn green"
> behaviour is illustrative — there is no real signal-controller integration.

---

## ✨ Features

- 📍 **Live GPS tracking** via the browser Geolocation API
- 🚨 **Start / Stop emergency mode** with one tap
- 🏥 **Nearest hospital search** via Google Places API (5 km radius)
- 🛣️ **Route display** from current position to selected hospital (Google Directions)
- 🚨 **SOS button** for any driver — captures location + situation, writes to Firebase
- 🔥 **Firebase Realtime DB** as the shared state layer (multiple devices see the same data)

---

## 📂 Project Structure

```
.
├── index.html         # Single page — cards, buttons, map div
├── style.css          # All styling
├── script.js          # All app logic (initMap, startEmergency, sendSOS, …)
├── config.example.js  # Template — copy to config.js and fill in real keys
├── .gitignore         # Ignores config.js (real keys stay local)
└── README.md
```

No build step. Open `index.html` directly or serve with any static server.

---

## ⚙️ Setup

### 1. Firebase

1. Create a project at <https://console.firebase.google.com>.
2. Enable **Realtime Database**.
3. From **Project settings → Your apps**, copy the config snippet.
4. Set database rules (development only — tighten before any real use):

   ```json
   {
     "rules": {
       ".read": true,
       ".write": true
     }
   }
   ```

### 2. Google Maps

1. In Google Cloud Console, create (or pick) a project.
2. **APIs & Services → Library** → enable **Maps JavaScript API** and **Places API**.
3. **APIs & Services → Credentials** → create an **API key**.
4. Restrict the key to your HTTP referrers (e.g. `localhost/*`, your deployed domain).

### 3. Configure the app

```bash
cp config.example.js config.js
# then edit config.js and paste your Firebase + Google Maps keys
```

`config.js` is in `.gitignore` — your real keys never leave your machine.

### 4. Run it

Any static server works:

```bash
# Python 3
python -m http.server 8080

# Or Node
npx serve .
```

Open <http://localhost:8080> in a browser. **Location access must be allowed** for the GPS features to work.

---

## 🔥 Firebase schema

The app writes to these paths:

| Path | Shape | Written by |
|---|---|---|
| `ambulance/location` | `{ lat, lon, speed, timestamp, active }` | `updateLocation()` while emergency is active |
| `ambulance/destination` | `{ name, lat, lon, timestamp }` | `selectHospital()` |
| `sos_alerts/{sosId}` | `{ id, location, situation, timestamp, status, reportedBy, priority, address }` | `processSOS()` |

Read these from a second device or a Firebase listener to power a control-room dashboard, traffic-signal controller, or driver alert app.

---

## 🧱 Architecture notes

- **No bundler / no framework.** Plain ES2017+ in the browser. The whole app is ~13 KB of JS.
- **`window.onload`** does async init: `firebase.initializeApp()` → `loadGoogleMapsAPI()` → `initMap()`. If `config.js` is missing or keys are placeholders, init fails noisily with `alert(...)`.
- **`watchPosition`** streams GPS updates while emergency is active. Stop button calls `clearWatch`.
- **Haversine distance** in `calculateDistance()` is used to rank hospitals returned by Places API.

---

## 🛣️ Roadmap (ideas, not implemented)

- Replace `alert()` UI with toast notifications
- Swap `config.js` for a build-time env injection on Vercel/Netlify
- Add a control-room view that listens to `ambulance/location` and renders all active ambulances on a shared map
- Real traffic-signal integration via municipal API

---

## 👤 Author

**VickyVignesh0913**

---

## 📄 License

MIT — see `LICENSE`.