import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../contexts/ThemeContext';

const TowerStatusCard = ({ tower, pots, getMoistureStatus, getMoistureColor }) => {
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
    towerName: {
      ...theme.typography.h5,
      color: theme.colors.text,
      fontWeight: 'bold',
    },
    status: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    statusText: {
      ...theme.typography.body2,
      marginLeft: theme.spacing.xs,
    },
    statusActive: {
      color: theme.colors.success,
    },
    statusInactive: {
      color: theme.colors.error,
    },
    statusDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    statusDotActive: {
      backgroundColor: theme.colors.success,
    },
    statusDotInactive: {
      backgroundColor: theme.colors.error,
    },
    potsContainer: {
      marginTop: theme.spacing.md,
    },
    potsTitle: {
      ...theme.typography.h6,
      color: theme.colors.text,
      marginBottom: theme.spacing.sm,
    },
    potsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    potItem: {
      width: '48%',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.sm,
      padding: theme.spacing.sm,
      marginBottom: theme.spacing.sm,
      borderWidth: 2,
      borderColor: theme.colors.border,
    },
    potName: {
      ...theme.typography.body2,
      color: theme.colors.text,
      fontWeight: '600',
      marginBottom: theme.spacing.xs,
    },
    potMoisture: {
      ...theme.typography.body2,
      marginBottom: theme.spacing.xs,
    },
    potStatus: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
    },
    wateringIndicator: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: theme.spacing.xs,
    },
    wateringText: {
      ...theme.typography.caption,
      color: theme.colors.info,
      marginLeft: theme.spacing.xs,
    },
  });

  const isActive = tower?.status === 'active';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.towerName}>{tower?.name || 'Tower 1'}</Text>
        <View style={styles.status}>
          <View
            style={[
              styles.statusDot,
              isActive ? styles.statusDotActive : styles.statusDotInactive,
            ]}
          />
          <Text
            style={[
              styles.statusText,
              isActive ? styles.statusActive : styles.statusInactive,
            ]}
          >
            {isActive ? 'Active' : 'Inactive'}
          </Text>
        </View>
      </View>

      <View style={styles.potsContainer}>
        <Text style={styles.potsTitle}>Pots & Soil Moisture</Text>
        <View style={styles.potsGrid}>
          {pots?.map((pot) => (
            <View
              key={pot.id}
              style={[
                styles.potItem,
                { borderColor: getMoistureColor(pot.soilMoisture) },
              ]}
            >
              <Text style={styles.potName}>{pot.name}</Text>
              <Text style={styles.potMoisture}>
                Moisture: <Text style={{ fontWeight: 'bold' }}>
                  {pot.soilMoisture?.toFixed(1) || 'N/A'}%
                </Text>
              </Text>
              <Text style={styles.potStatus}>
                Status: {getMoistureStatus(pot.soilMoisture)}
              </Text>
              {pot.watering && (
                <View style={styles.wateringIndicator}>
                  <Icon name="opacity" size={12} color={theme.colors.info} />
                  <Text style={styles.wateringText}>Watering...</Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export default TowerStatusCard; 