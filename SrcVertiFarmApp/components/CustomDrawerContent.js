import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const CustomDrawerContent = (props) => {
  const { currentUser, logout } = useAuth();
  const { theme, isDarkMode, toggleTheme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.card,
    },
    header: {
      padding: theme.spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    userInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    avatar: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: theme.spacing.md,
    },
    userDetails: {
      flex: 1,
    },
    userName: {
      ...theme.typography.h6,
      color: theme.colors.text,
      fontWeight: 'bold',
    },
    userEmail: {
      ...theme.typography.body2,
      color: theme.colors.textSecondary,
    },
    drawerSection: {
      marginTop: theme.spacing.md,
    },
    sectionTitle: {
      ...theme.typography.h6,
      color: theme.colors.textSecondary,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    drawerItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    drawerItemActive: {
      backgroundColor: `${theme.colors.primary}20`,
      borderRightWidth: 3,
      borderRightColor: theme.colors.primary,
    },
    drawerItemIcon: {
      marginRight: theme.spacing.md,
      width: 24,
      alignItems: 'center',
    },
    drawerItemText: {
      ...theme.typography.body1,
      color: theme.colors.text,
    },
    drawerItemTextActive: {
      color: theme.colors.primary,
      fontWeight: '600',
    },
    bottomSection: {
      marginTop: 'auto',
      padding: theme.spacing.lg,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    themeToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: theme.spacing.sm,
      marginBottom: theme.spacing.md,
    },
    themeToggleText: {
      ...theme.typography.body2,
      color: theme.colors.text,
    },
    logoutButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.sm,
    },
    logoutText: {
      ...theme.typography.body2,
      color: theme.colors.error,
      marginLeft: theme.spacing.md,
    },
  });

  const handleLogout = async () => {
    try {
      await logout();
      // Navigation will be handled automatically by the navigator
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Icon name="person" size={24} color="#fff" />
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.userName}>
              {currentUser?.displayName || 'User'}
            </Text>
            <Text style={styles.userEmail}>
              {currentUser?.email || 'user@example.com'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.drawerSection}>
        <Text style={styles.sectionTitle}>Main</Text>
        {props.state.routes.map((route, index) => {
          const isFocused = props.state.index === index;
          const { options } = props.descriptors[route.key];
          
          const onPress = () => {
            const event = props.navigation.emit({
              type: 'drawerItemPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              props.navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              style={[styles.drawerItem, isFocused && styles.drawerItemActive]}
              onPress={onPress}
            >
              <View style={styles.drawerItemIcon}>
                {options.drawerIcon ? (
                  options.drawerIcon({
                    focused: isFocused,
                    color: isFocused ? theme.colors.primary : theme.colors.text,
                    size: 24,
                  })
                ) : (
                  <Icon
                    name="circle"
                    size={24}
                    color={isFocused ? theme.colors.primary : theme.colors.text}
                  />
                )}
              </View>
              <Text
                style={[
                  styles.drawerItemText,
                  isFocused && styles.drawerItemTextActive,
                ]}
              >
                {options.title || route.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.bottomSection}>
        <TouchableOpacity style={styles.themeToggle} onPress={toggleTheme}>
          <Text style={styles.themeToggleText}>
            {isDarkMode ? 'Light Mode' : 'Dark Mode'}
          </Text>
          <Icon
            name={isDarkMode ? 'wb-sunny' : 'nightlight-round'}
            size={24}
            color={theme.colors.text}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Icon name="logout" size={24} color={theme.colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default CustomDrawerContent; 