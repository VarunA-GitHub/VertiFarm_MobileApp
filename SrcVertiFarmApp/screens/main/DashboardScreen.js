import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useFarming } from '../../contexts/FarmingContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigation } from '@react-navigation/native';
import StatCard from '../../components/StatCard';
import TowerStatusCard from '../../components/TowerStatusCard';
import AlertsCard from '../../components/AlertsCard';
import LogoutButton from '../../components/LogoutButton';

const DashboardScreen = () => {
  const { towers, alerts } = useFarming();
  const { currentUser } = useAuth();
  const { theme } = useTheme();
  const [refreshing, setRefreshing] = React.useState(false);
  const navigation = useNavigation();

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      padding: theme.spacing.md,
    },
    header: {
      marginBottom: theme.spacing.lg,
    },
    welcomeText: {
      ...theme.typography.h2,
      color: theme.colors.text,
      marginBottom: theme.spacing.xs,
    },
    subtitle: {
      ...theme.typography.body2,
      color: theme.colors.textSecondary,
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.lg,
    },
    section: {
      marginBottom: theme.spacing.lg,
    },
    sectionTitle: {
      ...theme.typography.h4,
      color: theme.colors.text,
      marginBottom: theme.spacing.md,
    },
    quickActions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.lg,
    },
    actionButton: {
      flex: 1,
      backgroundColor: theme.colors.card,
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.md,
      marginHorizontal: theme.spacing.xs,
      alignItems: 'center',
      ...theme.shadows.sm,
    },
    actionButtonText: {
      ...theme.typography.body2,
      color: theme.colors.text,
      marginTop: theme.spacing.xs,
      textAlign: 'center',
    },
    towerSection: {
      marginBottom: theme.spacing.xl,
    },
    towerTitle: {
      ...theme.typography.h5,
      color: theme.colors.primary,
      marginBottom: theme.spacing.sm,
    },
  });

  const getMoistureStatus = (moisture) => {
    if (moisture < 35) return 'Low';
    if (moisture < 60) return 'Normal';
    return 'High';
  };

  const getMoistureColor = (moisture) => {
    if (moisture < 35) return theme.colors.error;
    if (moisture < 60) return theme.colors.warning;
    return theme.colors.success;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      showsVerticalScrollIndicator={false}
    >
      <LogoutButton />
      <View style={styles.header}>
        <Text style={styles.welcomeText}>
          Welcome back, {currentUser?.name || currentUser?.displayName || 'User'}!
        </Text>
        <Text style={styles.subtitle}>
          Here's your vertical farming overview
        </Text>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Control')}>
            <Icon name="settings" size={24} color={theme.colors.primary} />
            <Text style={styles.actionButtonText}>Control Panel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Analytics')}>
            <Icon name="analytics" size={24} color={theme.colors.primary} />
            <Text style={styles.actionButtonText}>Analytics</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Alerts')}>
            <Icon name="notifications" size={24} color={theme.colors.primary} />
            <Text style={styles.actionButtonText}>Alerts</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Towers Overview */}
      {towers.length === 0 ? (
        <Text>No towers found.</Text>
      ) : (
        towers.map((tower) => (
          <View key={tower.key} style={styles.towerSection}>
            <Text style={styles.towerTitle}>{tower.config.name}</Text>
            <View style={styles.statsGrid}>
              <StatCard
                title="Active Plants"
                value={tower.config.activePlants ?? tower.config.pot_count ?? 'N/A'}
                icon="eco"
                color={theme.colors.success}
                style={{ width: '48%', marginBottom: theme.spacing.md }}
              />
              <StatCard
                title="Temperature"
                value={`${tower.config.sensors?.temp?.toFixed(1) ?? tower.config.temperature?.toFixed(1) ?? 'N/A'}°C`}
                icon="thermostat"
                color={theme.colors.warning}
                style={{ width: '48%', marginBottom: theme.spacing.md }}
              />
              <StatCard
                title="Humidity"
                value={`${tower.config.sensors?.humidity?.toFixed(1) ?? tower.config.humidity?.toFixed(1) ?? 'N/A'}%`}
                icon="wb-sunny"
                color={theme.colors.info}
                style={{ width: '48%', marginBottom: theme.spacing.md }}
              />
              <StatCard
                title="Light Level"
                value={`${tower.config.sensors?.light?.toFixed(0) ?? tower.config.lightIntensity?.toFixed(0) ?? 'N/A'} lux`}
                icon="wb-sunny"
                color={theme.colors.primary}
                style={{ width: '48%', marginBottom: theme.spacing.md }}
              />
            </View>
        <TowerStatusCard
              tower={tower.config}
              pots={tower.pots}
          getMoistureStatus={getMoistureStatus}
          getMoistureColor={getMoistureColor}
        />
      </View>
        ))
      )}

      {/* Recent Alerts */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Alerts</Text>
        <AlertsCard alerts={alerts.slice(0, 3)} />
      </View>
    </ScrollView>
  );
};

export default DashboardScreen; 