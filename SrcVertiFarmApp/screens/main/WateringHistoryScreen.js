import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFarming } from '../../contexts/FarmingContext';
import { useTheme } from '../../contexts/ThemeContext';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const WateringHistoryScreen = () => {
  const [loading, setLoading] = useState(false);
  const { wateringHistory, setWateringHistory } = useFarming();
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background, padding: 16 },
    item: {
      backgroundColor: theme.colors.card,
      borderRadius: 18,
      padding: 24,
      marginBottom: 20,
      ...theme.shadows.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
    title: { fontWeight: 'bold', color: theme.colors.primary, fontSize: 22 },
    chip: { borderRadius: 14, paddingHorizontal: 12, paddingVertical: 4, marginLeft: 12, backgroundColor: theme.colors.info },
    chipText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
    label: { color: theme.colors.textSecondary, fontSize: 16 },
    value: { color: theme.colors.text, fontSize: 18 },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    event: { fontWeight: 'bold', color: theme.colors.info, marginLeft: 8, fontSize: 18 },
    divider: { height: 2, backgroundColor: theme.colors.border, marginVertical: 12, opacity: 0.5 },
    empty: { textAlign: 'center', color: theme.colors.textSecondary, marginTop: 40 },
  });

  const renderItem = ({ item, index }) => (
    <View>
      <View style={styles.item}>
        <View style={styles.titleRow}>
          <Icon
            name={item.event === 'start' ? 'play-arrow' : 'stop'}
            size={20}
            color={item.event === 'start' ? theme.colors.success : theme.colors.error}
            style={{ marginRight: 6 }}
          />
          <Text style={styles.title}>{item.potName || item.potId}</Text>
          <View style={[styles.chip, { backgroundColor: item.mode === 'automatic' ? theme.colors.info : theme.colors.warning }]}> 
            <Text style={styles.chipText}>{item.mode}</Text>
          </View>
        </View>
        <View style={styles.row}><Text style={styles.label}>Event:</Text><Text style={styles.event}>{item.event}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Time:</Text><Text style={styles.value}>{new Date(item.time).toLocaleString()}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Moisture:</Text><Text style={styles.value}>{item.moisture ?? 'N/A'}%</Text></View>
        <View style={styles.row}><Text style={styles.label}>Thresholds:</Text><Text style={styles.value}>Min: {item.thresholds?.min ?? '-'} / Max: {item.thresholds?.max ?? '-'}</Text></View>
      </View>
      {index < wateringHistory.length - 1 && <View style={styles.divider} />}
    </View>
  );

  const retrieveLogs = async () => {
    setLoading(true);
    try {
      const logs = await AsyncStorage.getItem('wateringLogs');
      await new Promise(resolve => setTimeout(resolve, 800)); // Simulate loading
      if (logs) {
        try {
          setWateringHistory(JSON.parse(logs));
        } catch (e) {
          // Optionally handle JSON parse error
          console.error('Failed to parse logs:', e);
        }
      }
    } catch (e) {
      // Optionally show an error message
      console.error('Error retrieving logs:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {wateringHistory.length === 0 ? (
        <Text style={styles.empty}>No watering events yet.</Text>
      ) : (
        <FlatList
          data={wateringHistory}
          keyExtractor={(_, idx) => idx.toString()}
          renderItem={renderItem}
        />
      )}
      {loading && (
        <View style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.7)', justifyContent: 'center', alignItems: 'center', zIndex: 10}}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={{marginTop: 16, fontSize: 18, color: theme.colors.primary}}>Loading logs...</Text>
        </View>
      )}
    </View>
  );
};

export default WateringHistoryScreen; 