import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const theme = {
    colors: {
      primary: '#2e7d32',
      secondary: '#1976d2',
      success: '#4caf50',
      warning: '#ff9800',
      error: '#f44336',
      info: '#2196f3',
      background: isDarkMode ? '#121212' : '#ffffff',
      surface: isDarkMode ? '#1e1e1e' : '#f5f5f5',
      text: isDarkMode ? '#ffffff' : '#000000',
      textSecondary: isDarkMode ? '#b0b0b0' : '#666666',
      border: isDarkMode ? '#333333' : '#e0e0e0',
      card: isDarkMode ? '#1e1e1e' : '#ffffff',
      shadow: isDarkMode ? '#000000' : '#000000'
    },
    spacing: {
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
      xxl: 48
    },
    borderRadius: {
      sm: 4,
      md: 8,
      lg: 12,
      xl: 16
    },
    typography: {
      h1: {
        fontSize: 32,
        fontWeight: 'bold'
      },
      h2: {
        fontSize: 28,
        fontWeight: 'bold'
      },
      h3: {
        fontSize: 24,
        fontWeight: 'bold'
      },
      h4: {
        fontSize: 20,
        fontWeight: '600'
      },
      h5: {
        fontSize: 18,
        fontWeight: '600'
      },
      h6: {
        fontSize: 16,
        fontWeight: '600'
      },
      body1: {
        fontSize: 16
      },
      body2: {
        fontSize: 14
      },
      caption: {
        fontSize: 12
      }
    },
    shadows: {
      sm: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 1,
        },
        shadowOpacity: 0.18,
        shadowRadius: 1.0,
        elevation: 1,
      },
      md: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
      },
      lg: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 4,
        },
        shadowOpacity: 0.30,
        shadowRadius: 4.65,
        elevation: 8,
      }
    }
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const value = {
    theme,
    isDarkMode,
    toggleTheme
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}; 