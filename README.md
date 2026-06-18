# VertiFarm Mobile App

A comprehensive React Native mobile application for smart vertical farming management. VertiFarm enables users to monitor, control, and analyze their soil-based vertical farming towers in real-time from anywhere.

<center><img src="./assets/icon.png" alt="VertiFarm Mobile App" width="200"/></center>

## 🌱 About VertiFarm

VertiFarm is a smart vertical farming management app that helps you monitor, control, and analyze your fully soil-based vertical towers in real-time. Easily track soil moisture and other sensor data, automate watering, and optimize your growing environment for better yields—all with soil as the growing medium.

### Key Features

* **Real-time Monitoring**: Track soil moisture, temperature, humidity, and light levels
* **Automated Watering Control**: Set custom thresholds for automatic watering
* **Manual Control**: Override automated systems with manual watering controls
* **Multi-Tower Management**: Scale your operation with multiple vertical towers
* **Sensor Analytics**: Visualize data with charts and smart summaries
* **Watering History**: Complete log of all watering events and system activities
* **Alert System**: Get notified of system issues and threshold breaches
* **User Authentication**: Secure login and registration with Firebase
* **Cross-Platform**: Works on iOS, Android, and Web

## 🏗️ Project Structure

```
SrcVertiFarmApp/
├── components/          # Reusable UI components
│   ├── AlertsCard.js
│   ├── CustomDrawerContent.js
│   ├── LogoutButton.js
│   ├── StatCard.js
│   └── TowerStatusCard.js
├── contexts/           # React Context providers
│   ├── AlertContext.js
│   ├── AuthContext.js
│   ├── FarmingContext.js
│   └── ThemeContext.js
├── navigation/         # Navigation configuration
│   └── AppNavigator.js
├── screens/           # App screens
│   ├── auth/          # Authentication screens
│   │   ├── LoginScreen.js
│   │   ├── RegisterScreen.js
│   │   └── ForgotPasswordScreen.js
│   └── main/          # Main app screens
│       ├── DashboardScreen.js
│       ├── FarmingOverviewScreen.js
│       ├── SensorAnalyticsScreen.js
│       ├── ControlPanelScreen.js
│       ├── AlertsScreen.js
│       ├── TowerManagementScreen.js
│       ├── ReportGenerationScreen.js
│       ├── ProfileScreen.js
│       └── WateringHistoryScreen.js
└── firebase.js        # Firebase configuration
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Firebase project setup

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd react-native-firebase-master
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Configure Firebase**
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Download `google-services.json` and place it in the `android/app/` directory
   - Update Firebase configuration in `src/firebase/config.js`

4. **Start the development server**
   ```bash
   # With Expo
   npx expo start
   
   # For Android
   npx expo run:android
   
   # For iOS
   npx expo run:ios
   ```

## 📱 App Features

### Dashboard
- Overview of all towers and their current status
- Quick access to key metrics and recent activities
- Real-time alerts and notifications

### Farming Overview
- Detailed information about vertical farming benefits
- Setup instructions for VertiFarm modules
- Tower status monitoring

### Control Panel
- **Manual Mode**: Direct control over watering for each pot
- **Automatic Mode**: Set moisture thresholds for automated watering
- Real-time soil moisture monitoring with color indicators
- Customizable thresholds per pot or global settings

### Sensor Analytics
- Interactive charts showing soil moisture over time
- Smart summaries with watering frequency analysis
- Moisture trend analysis and predictions
- Threshold breach monitoring

### Tower Management
- Add and configure multiple vertical towers
- Individual tower settings and monitoring
- Scalable architecture for large operations

### Alerts & Reports
- Real-time alert system for system issues
- Comprehensive watering history logs
- Report generation for analysis and optimization

## 🛠️ Technology Stack

- **Frontend**: React Native with Expo
- **Backend**: Firebase (Authentication, Firestore, Realtime Database)
- **Navigation**: React Navigation (Stack, Tab, Drawer)
- **UI Components**: React Native Vector Icons
- **Charts**: React Native Chart Kit
- **State Management**: React Context API
- **Storage**: AsyncStorage for local data persistence

## 🔧 Configuration

### Firebase Setup
1. Enable Authentication (Email/Password)
2. Create Firestore database
3. Set up Realtime Database
4. Configure security rules

### Environment Variables
Create a `.env` file in the root directory:
```
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_auth_domain
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_storage_bucket
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id
```

## 📊 Data Structure

### Tower Configuration
```javascript
{
  id: "tower_1",
  name: "Tower A",
  pots: [
    {
      id: "pot_1",
      name: "Pot 1",
      moisture: 65,
      status: "watering" | "idle",
      thresholds: { min: 30, max: 80 }
    }
  ]
}
```

### Watering History
```javascript
{
  id: "event_1",
  towerId: "tower_1",
  potId: "pot_1",
  startTime: "2024-01-01T10:00:00Z",
  endTime: "2024-01-01T10:05:00Z",
  mode: "automatic" | "manual",
  startMoisture: 25,
  endMoisture: 75,
  thresholds: { min: 30, max: 80 }
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Email: vertifarmrvce@gmail.com
- Create an issue in the repository

## 🌟 Benefits of Vertical Farming

- **Space-efficient and scalable** - Grow more in less space
- **Uses up to 90% less water** than traditional farming
- **Year-round crop production** regardless of season
- **Reduced need for pesticides** in controlled environments
- **Automated monitoring and control** for optimal conditions
- **Higher yields per square meter** compared to traditional farming

---

**Built with ❤️ for sustainable agriculture and smart farming solutions.**
