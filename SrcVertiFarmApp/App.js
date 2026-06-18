import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'react-native';
import { AuthProvider } from './contexts/AuthContext';
import { FarmingProvider } from './contexts/FarmingContext';
import { AlertProvider } from './contexts/AlertContext';
import AppNavigator from './navigation/AppNavigator';
import { ThemeProvider } from './contexts/ThemeContext';

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <FarmingProvider>
          <AlertProvider>
            <NavigationContainer>
              <AppNavigator />
            </NavigationContainer>
          </AlertProvider>
        </FarmingProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App; 