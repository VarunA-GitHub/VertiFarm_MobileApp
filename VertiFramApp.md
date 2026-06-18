# VertiFarm Control Panel — Complete Developer Guide

## Table of Contents
1. [Project Structure](#project-structure)
2. [ESP32 OTP Pairing Flow](#esp32-otp-pairing-flow)
3. [Control Panel Logic](#control-panel-logic)
4. [Watering History Log](#watering-history-log)
5. [Sensor Analytics & Graphs](#sensor-analytics--graphs)
6. [Extending/Integrating the Logic](#extendingintegrating-the-logic)
7. [Key Implementation Details](#key-implementation-details)
8. [React/JS Concepts Used](#reactjs-concepts-used)
9. [How to Run & Test](#how-to-run--test)

---

## Project Structure

- **vite/src/components/ESP32Pairing.jsx**: Main UI for ESP32 OTP pairing (email-based, secure, demo-friendly)
- **vite/src/firebase/config.js**: Firebase config for frontend (auth, Firestore)
- **vite/src/routes/MainRoutes.jsx**: Main app routes (ESP32 Pairing is home page and in sidebar)
- **vite/src/menu-items/dashboard.js**: Sidebar menu config (ESP32 Pairing is top item)
- **vite/src/views/pages/farming/**
  - `ControlPanel.jsx`: Main UI for controlling pots, modes, and thresholds.
  - `SensorAnalytics.jsx`: Analytics dashboard with graphs and smart summaries.
  - `WateringHistory.jsx`: Displays the watering event log.
- **vite/src/contexts/FarmingContext.jsx**: Global state for pots, modes, and sensor data.
- **vite/src/mockTowerData.js**: Initial mock data for pots.
- **vite/src/views/pages/farming/`*`**: Other farming-related pages.
- **berry-free-react-admin-template-main/vertifarm-backend/**: Node.js/Express backend (handles OTP, email, API)

---

## ESP32 OTP Pairing Flow

- **Purpose:** Securely pair an ESP32 (or simulate pairing) using a 6-digit OTP sent to the user's email.
- **Frontend:**
  - User enters their email on the ESP32 Pairing screen.
  - User receives a 6-digit OTP in their email.
  - User enters the OTP in the app; if correct, pairing is successful.
- **Backend:**
  - `/api/pairing_otps/generate`: Generates OTP, stores in Firestore, sends email.
  - `/api/pairing_otps/verify`: Verifies OTP, marks as used, returns success/failure.
- **No real ESP32 required for demo/testing!**
- **All logic is visible and testable from the web app.**

---

## Control Panel Logic

### Modes
- **Manual Mode**: User starts/stops watering each pot manually.
- **Automatic Mode**: System starts/stops watering based on soil moisture thresholds.

### Thresholds
- **All Pots**: One min/max threshold for all pots.
- **Each Pot**: Custom min/max thresholds per pot.
- **Edit/Save**: Thresholds can be edited and saved; changes apply immediately.

### Pot Controls
- Each pot card shows:
  - Name (editable)
  - Status (Watering/Idle)
  - Soil moisture (with color indicator)
  - Start/Stop button (manual override)
  - Current thresholds

### Watering Logic
- **Automatic**: If soil moisture < min, watering starts. If >= max, watering stops and is logged.
- **Manual**: User can start/stop at any time. Manual events are also logged.
- **Moisture Simulation**: Moisture increases while watering, decreases otherwise (for demo/testing).

---

## Watering History Log
- Every watering event (manual or automatic) is logged per pot.
- Log entry includes:
  - Start/End time
  - Thresholds used
  - Start/End moisture
  - Mode (manual/automatic)
- Log is used for analytics and can be filtered by pot or mode.

---

## Sensor Analytics & Graphs
- **Graphs**: Show soil moisture over time for each pot, using watering history log.
- **Summary Card**: Shows:
  - Current soil moisture
  - Last watering event (time, mode, before/after moisture)
  - Watering frequency (last 24h)
  - Moisture trend (rising/falling/stable)
  - Threshold breaches (last 7d)
  - Estimated time to next watering (based on drying rate)
- **Switch between pots and chart types (area/line).**

---

## Extending/Integrating the Logic
- **State Management**: All logic is in React context (`FarmingContext`).
- **To integrate:**
  - Import and use the context in your app.
  - Use the same data structure for pots and watering history.
  - Reuse or adapt the ControlPanel, WateringHistory, and SensorAnalytics components.
- **API Integration**: Replace mock/simulated data with real sensor and actuator APIs as needed.
- **OTP Pairing**: The ESP32Pairing component and backend API are ready for real or simulated use.

---

## Key Implementation Details
- **Automatic watering logic** runs in a timer (`setInterval` in a `useEffect`).
- **Thresholds** are stored in state and localStorage for persistence.
- **Watering events** are logged with all relevant details for analytics.
- **Graphs** are built from the log, not from live sensor polling.
- **UI/UX**: Modern, responsive, and clear for both desktop and mobile.
- **OTP Pairing**: Secure, email-based, and demo-friendly for ECE/CS students.

---

## React/JS Concepts Used
- **React Context** for global state
- **Hooks**: `useState`, `useEffect`, `useMemo`, `useRef`
- **Component composition** for modular UI
- **Material UI** for design system
- **Recharts** for graphing
- **LocalStorage** for persistence
- **Functional programming** for data processing

---

## How to Run & Test
1. **Install dependencies (frontend and backend):**
   ```bash
   # Frontend
   cd berry-free-react-admin-template-main/vite
   npm install
   # Backend
   cd ../vertifarm-backend
   npm install
   ```
2. **Start the backend:**
   ```bash
   cd berry-free-react-admin-template-main/vertifarm-backend
   npm start
   ```
3. **Start the frontend:**
   ```bash
   cd ../vite
   npm run dev
   ```
4. **Open in browser:**
   - Go to `http://localhost:3000` (or as shown in terminal)
5. **Test features:**
   - ESP32 OTP Pairing: Enter your email, get OTP, enter OTP, see success/failure
   - Switch between manual/automatic modes
   - Edit thresholds and observe pot behavior
   - Start/stop watering manually
   - Check the watering history log and analytics page

---

## Tips for Your Friend or Cursor AI
- **To add new pots:** Update `mockTowerData.js` and context logic.
- **To connect to real hardware:** Replace the simulation logic in context with API calls.
- **To customize UI:** Edit the Material UI components as needed.
- **To add new analytics:** Use the watering history log as your data source.
- **To extend OTP pairing:** Use the ESP32Pairing component and backend API as a template for any device pairing/verification flow.
- **All code is organized for easy navigation and extension by AI or human developers.**

---

**This guide is now ready for Cursor AI or any developer to understand, run, and extend the VertiFarm Control Panel project!** 