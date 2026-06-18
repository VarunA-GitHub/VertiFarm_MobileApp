import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../contexts/ThemeContext';

const AlertsCard = ({ alerts, onPress }) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.md,
      ...theme.shadows.sm,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    title: {
      ...theme.typography.h6,
      color: theme.colors.text,
      fontWeight: 'bold',
    },
    viewAll: {
      color: theme.colors.primary,
      fontSize: 14,
    },
    alertItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingVertical: theme.spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    alertItemLast: {
      borderBottomWidth: 0,
    },
    alertIcon: {
      marginRight: theme.spacing.sm,
      marginTop: 2,
    },
    alertContent: {
      flex: 1,
    },
    alertTitle: {
      ...theme.typography.body2,
      color: theme.colors.text,
      fontWeight: '600',
      marginBottom: theme.spacing.xs,
    },
    alertMessage: {
      ...theme.typography.body2,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.xs,
    },
    alertTime: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: theme.spacing.lg,
    },
    emptyIcon: {
      marginBottom: theme.spacing.sm,
    },
    emptyText: {
      ...theme.typography.body2,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
  });

  const getAlertIcon = (severity) => {
    switch (severity) {
      case 'error':
        return { name: 'error', color: theme.colors.error };
      case 'warning':
        return { name: 'warning', color: theme.colors.warning };
      case 'info':
        return { name: 'info', color: theme.colors.info };
      default:
        return { name: 'notifications', color: theme.colors.primary };
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  if (!alerts || alerts.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Recent Alerts</Text>
        </View>
        <View style={styles.emptyState}>
          <Icon
            name="notifications-none"
            size={32}
            color={theme.colors.textSecondary}
            style={styles.emptyIcon}
          />
          <Text style={styles.emptyText}>No alerts at the moment</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Recent Alerts</Text>
        {onPress && (
          <TouchableOpacity onPress={onPress}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {alerts.map((alert, index) => {
        const icon = getAlertIcon(alert.severity);
        const isLast = index === alerts.length - 1;
        
        return (
          <View
            key={alert.id}
            style={[styles.alertItem, isLast && styles.alertItemLast]}
          >
            <Icon
              name={icon.name}
              size={20}
              color={icon.color}
              style={styles.alertIcon}
            />
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>{alert.type}</Text>
              <Text style={styles.alertMessage}>{alert.message}</Text>
              <Text style={styles.alertTime}>
                {formatTime(alert.timestamp)}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};

export default AlertsCard; 