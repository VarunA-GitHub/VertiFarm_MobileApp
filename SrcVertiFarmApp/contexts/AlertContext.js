import React, { createContext, useContext, useState } from 'react';
import { Alert } from 'react-native';

const AlertContext = createContext();

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
};

export const AlertProvider = ({ children }) => {
  const [alerts, setAlerts] = useState([]);

  const showAlert = (title, message, buttons = [{ text: 'OK' }]) => {
    Alert.alert(title, message, buttons);
  };

  const showSuccess = (message) => {
    showAlert('Success', message);
  };

  const showError = (message) => {
    showAlert('Error', message);
  };

  const showWarning = (message) => {
    showAlert('Warning', message);
  };

  const showConfirmation = (title, message, onConfirm, onCancel) => {
    Alert.alert(
      title,
      message,
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: onCancel
        },
        {
          text: 'Confirm',
          onPress: onConfirm
        }
      ]
    );
  };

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

  const clearAllAlerts = () => {
    setAlerts([]);
  };

  const value = {
    alerts,
    showAlert,
    showSuccess,
    showError,
    showWarning,
    showConfirmation,
    addAlert,
    markAlertAsRead,
    deleteAlert,
    clearAllAlerts
  };

  return (
    <AlertContext.Provider value={value}>
      {children}
    </AlertContext.Provider>
  );
}; 