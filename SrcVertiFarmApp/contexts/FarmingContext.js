import React, { createContext, useContext, useState, useEffect } from 'react';
import database from '@react-native-firebase/database';
import { useAuth } from './AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

const FarmingContext = createContext();

export const useFarming = () => {
  const context = useContext(FarmingContext);
  if (!context) {
    throw new Error('useFarming must be used within a FarmingProvider');
  }
  return context;
};

// Utility to convert object with numeric keys to array
function objectToArray(obj) {
  if (Array.isArray(obj)) return obj;
  if (obj && typeof obj === 'object') {
    return Object.keys(obj)
      .sort((a, b) => Number(a) - Number(b))
      .map(k => obj[k]);
  }
  return [];
}

export const FarmingProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [towers, setTowers] = useState([]); // Array of { key, config, pots }
  const [alerts, setAlerts] = useState([]);
  const [wateringHistory, setWateringHistory] = useState([]);
  const [rtdbError, setRtdbError] = useState(null);

  // Listen to all towers in Realtime Database
  useEffect(() => {
    const ref = database().ref('/towers');
    const onValueChange = ref.on('value',
      snapshot => {
        setRtdbError(null);
        const towersData = snapshot.val() || {};
        const towersArr = Object.entries(towersData).map(([key, data]) => {
          const potCount = data.pot_count || (objectToArray(data.sensors?.moisture).length || 0) || 0;
          const moistureArr = objectToArray(data.sensors?.moisture);
          const wateringArr = objectToArray(data.watering_command);
          const minArr = objectToArray(data.thresholds?.min);
          const maxArr = objectToArray(data.thresholds?.max);
          const lastWateredArr = objectToArray(data.last_watered);
          const pots = Array.from({ length: potCount }).map((_, idx) => ({
            id: idx.toString(),
            name: `Pot ${idx + 1}`,
            soilMoisture: moistureArr[idx] ?? 0,
            lastWatered: lastWateredArr[idx] ?? null,
            watering: wateringArr[idx] ?? false,
            minThreshold: minArr[idx] ?? 30,
            maxThreshold: maxArr[idx] ?? 70
          }));
          return {
            key,
            config: {
              ...data,
              name: data.name || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
              pot_count: potCount
            },
            pots
          };
        });
        setTowers(towersArr);
      },
      error => {
        setRtdbError(error?.message || 'Failed to connect to Realtime Database');
      }
    );
    return () => ref.off('value', onValueChange);
  }, []);

  // Alert management
  const addAlert = (type, message, severity = 'info') => {
    const newAlert = {
      id: Date.now().toString(),
      type,
      message,
      severity,
      timestamp: new Date(),
      read: false
    };
    setAlerts(prev => [newAlert, ...prev]);
    // Trigger local notification
    Notifications.scheduleNotificationAsync({
      content: {
        title: `Alert: ${type}`,
        body: message,
        sound: true,
        color: severity === 'error' || severity === 'critical' ? '#d32f2f' : undefined,
        data: { severity },
      },
      trigger: null, // immediate
    });
  };

  const markAlertAsRead = (alertId) => {
    setAlerts(prev =>
      prev.map(alert =>
        alert.id === alertId ? { ...alert, read: true } : alert
      )
    );
  };

  const deleteAlert = (alertId) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
  };

  // Log a watering event and cache to AsyncStorage
  const logWateringEvent = (event) => {
    setWateringHistory(prev => [event, ...prev]);
  };

  // On mount, load logs from AsyncStorage
  useEffect(() => {
    (async () => {
      const logs = await AsyncStorage.getItem('wateringLogs');
      if (logs) setWateringHistory(JSON.parse(logs));
    })();
  }, []);

  // Whenever wateringHistory changes, cache it
  useEffect(() => {
    if (wateringHistory.length > 0) {
      AsyncStorage.setItem('wateringLogs', JSON.stringify(wateringHistory));
    }
  }, [wateringHistory]);

  // Start/Stop watering for a specific tower/pot
  const startWatering = async (towerKey, potId, duration, thresholds, moisture) => {
    const idx = parseInt(potId, 10);
    await database().ref(`/towers/${towerKey}/watering_command/${idx}`).set(true);
    logWateringEvent({
      towerKey,
      potId,
      potName: `Pot ${idx + 1}`,
      mode: 'manual',
      event: 'start',
      time: new Date().toISOString(),
      thresholds,
      moisture,
    });
    if (duration) {
      setTimeout(() => stopWatering(towerKey, potId, thresholds, moisture), duration * 1000);
    }
  };

  const stopWatering = async (towerKey, potId, thresholds, moisture) => {
    const idx = parseInt(potId, 10);
    await database().ref(`/towers/${towerKey}/watering_command/${idx}`).set(false);
    logWateringEvent({
      towerKey,
      potId,
      potName: `Pot ${idx + 1}`,
      mode: 'manual',
      event: 'stop',
      time: new Date().toISOString(),
      thresholds,
      moisture,
    });
  };

  // Update tower config (min/max moisture, mode, etc.)
  const updateTowerConfig = async (towerKey, updates) => {
    await database().ref(`/towers/${towerKey}`).update(updates);
    setTowers(prev => prev.map(t => t.key === towerKey ? { ...t, config: { ...t.config, ...updates } } : t));
  };

  // Update a single pot's thresholds in RTDB
  const updatePotThreshold = async (towerKey, potIndex, min, max) => {
    const minRef = database().ref(`/towers/${towerKey}/thresholds/min`);
    const maxRef = database().ref(`/towers/${towerKey}/thresholds/max`);
    // Get current arrays
    const [minSnap, maxSnap] = await Promise.all([minRef.once('value'), maxRef.once('value')]);
    let minArr = Array.isArray(minSnap.val()) ? minSnap.val() : [];
    let maxArr = Array.isArray(maxSnap.val()) ? maxSnap.val() : [];
    // Ensure arrays are long enough
    while (minArr.length <= potIndex) minArr.push(30);
    while (maxArr.length <= potIndex) maxArr.push(70);
    minArr[potIndex] = min;
    maxArr[potIndex] = max;
    await minRef.set(minArr);
    await maxRef.set(maxArr);
  };

  // Check for alerts based on sensor data
  useEffect(() => {
    if (towers.length > 0) {
      towers.forEach(({ config }) => {
        if (config.temperature > 28) {
          addAlert('Temperature', `Temperature above threshold (28°C) in ${config.name}`, 'warning');
    }
        if (config.humidity < 40) {
          addAlert('Humidity', `Humidity below threshold (40%) in ${config.name}`, 'warning');
    }
        if (config.soilMoisture < 30) {
          addAlert('Soil Moisture', `Soil moisture below threshold (30%) in ${config.name}`, 'warning');
        }
      });
    }
  }, [towers]);

  const value = {
    towers, // Array of { key, config, pots }
    alerts,
    addAlert,
    markAlertAsRead,
    deleteAlert,
    startWatering,
    stopWatering,
    updateTowerConfig,
    updatePotThreshold,
    wateringHistory,
    logWateringEvent,
    rtdbError
  };

  return (
    <FarmingContext.Provider value={value}>
      {children}
    </FarmingContext.Provider>
  );
}; 