import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, TextInput } from 'react-native';
import WateringHistoryScreen from './WateringHistoryScreen';
import { useFarming } from '../../contexts/FarmingContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import Icon from 'react-native-vector-icons/MaterialIcons';
import database from '@react-native-firebase/database';
import LogoutButton from '../../components/LogoutButton';

const ControlPanelScreen = () => {
  const { towers, updatePotThreshold, startWatering, stopWatering } = useFarming();
  const { autoMode, setAutoMode, setThresholdsInMeta, minThresholds, maxThresholds } = useAuth();
  const { theme } = useTheme();
  const [saving, setSaving] = useState({}); // { [towerKey_potId]: bool }
  const [wateringLoading, setWateringLoading] = useState({}); // { [towerKey_potId]: bool }
  const [potThresholds, setPotThresholds] = useState({}); // { [towerKey_potId]: { min, max } }
  const [allPotsThresholds, setAllPotsThresholds] = useState({}); // { [towerKey]: { min, max } }
  const [savingAll, setSavingAll] = useState({}); // { [towerKey]: bool }

  // Initialize per-pot thresholds from towers
  React.useEffect(() => {
    const t = {};
    towers.forEach(tower => {
      tower.pots.forEach(pot => {
        const key = `${tower.key}_${pot.id}`;
        t[key] = {
          min: pot.minThreshold,
          max: pot.maxThreshold
        };
      });
    });
    setPotThresholds(t);
  }, [towers.length]);

  // Initialize all-pots thresholds from first pot in each tower
  React.useEffect(() => {
    const t = {};
    towers.forEach(tower => {
      if (tower.pots.length > 0) {
        t[tower.key] = {
          min: tower.pots[0].minThreshold,
          max: tower.pots[0].maxThreshold
        };
      } else {
        t[tower.key] = { min: 30, max: 70 };
      }
    });
    setAllPotsThresholds(t);
  }, [towers.length]);

  const handleModeToggle = async () => {
    await setAutoMode(!autoMode);
  };

  const handleThresholdChange = (towerKey, potId, field, value) => {
    setPotThresholds(prev => ({
      ...prev,
      [`${towerKey}_${potId}`]: {
        ...prev[`${towerKey}_${potId}`],
        [field]: value
      }
    }));
  };

  const handleSavePotThresholds = async (towerKey, potId) => {
    const key = `${towerKey}_${potId}`;
    setSaving(prev => ({ ...prev, [key]: true }));
    const { min, max } = potThresholds[key];
    await updatePotThreshold(towerKey, parseInt(potId, 10), Number(min), Number(max));
    setSaving(prev => ({ ...prev, [key]: false }));
  };

  const handleStartWatering = async (towerKey, potId) => {
    setWateringLoading((prev) => ({ ...prev, [`${towerKey}_${potId}`]: true }));
    const key = `${towerKey}_${potId}`;
    const thresholds = {
      min: Number(potThresholds[key]?.min ?? 30),
      max: Number(potThresholds[key]?.max ?? 70),
    };
    const pot = towers.find(t => t.key === towerKey)?.pots.find(p => p.id === potId);
    const moisture = pot ? pot.soilMoisture : null;
    await startWatering(towerKey, potId, 10, thresholds, moisture); // 10 seconds for demo
    await updateLastWateredForPot(towerKey, parseInt(potId, 10)); // Update last watered time
    setWateringLoading((prev) => ({ ...prev, [`${towerKey}_${potId}`]: false }));
  };

  const handleStopWatering = async (towerKey, potId) => {
    setWateringLoading((prev) => ({ ...prev, [`${towerKey}_${potId}`]: true }));
    const key = `${towerKey}_${potId}`;
    const thresholds = {
      min: Number(potThresholds[key]?.min ?? 30),
      max: Number(potThresholds[key]?.max ?? 70),
    };
    const pot = towers.find(t => t.key === towerKey)?.pots.find(p => p.id === potId);
    const moisture = pot ? pot.soilMoisture : null;
    await stopWatering(towerKey, potId, thresholds, moisture);
    setWateringLoading((prev) => ({ ...prev, [`${towerKey}_${potId}`]: false }));
  };

  // Update all pots' thresholds in a tower
  const handleSaveAllPotsThresholds = async (towerKey, potCount) => {
    setSavingAll(prev => ({ ...prev, [towerKey]: true }));
    try {
      const { min, max } = allPotsThresholds[towerKey];
      // Update all pots in RTDB
      const minArr = Array(potCount).fill(Number(min));
      const maxArr = Array(potCount).fill(Number(max));
      const minRef = database().ref(`/towers/${towerKey}/thresholds/min`);
      const maxRef = database().ref(`/towers/${towerKey}/thresholds/max`);
      await minRef.set(minArr);
      await maxRef.set(maxArr);

      // Update local per-pot thresholds state for immediate UI feedback
      setPotThresholds(prev => {
        const updated = { ...prev };
        for (let i = 0; i < potCount; i++) {
          updated[`${towerKey}_${i}`] = { min, max };
        }
        return updated;
      });
    } catch (error) {
      console.error('Error saving all pots thresholds:', error);
      // Optionally show an alert/snackbar here
    } finally {
      setSavingAll(prev => ({ ...prev, [towerKey]: false }));
    }
  };

  const updateLastWateredForPot = async (towerKey, potIndex) => {
    const lastWateredRef = database().ref(`/towers/${towerKey}/last_watered`);
    // Get current array
    const snapshot = await lastWateredRef.once('value');
    let arr = Array.isArray(snapshot.val()) ? snapshot.val() : [];
    while (arr.length <= potIndex) arr.push(0);
    arr[potIndex] = Date.now();
    await lastWateredRef.set(arr);
  };

  // Only show tower_01 in the UI
  const tower01 = towers.find(t => t.key === 'tower_01');
  // Debug log
  console.log('Towers from RTDB:', towers.map(t => t.key));

  const styles = StyleSheet.create({
    container: { flexGrow: 1, alignItems: 'center', padding: 20, backgroundColor: '#fff' },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
    section: { width: '100%', marginBottom: 24 },
    sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10, alignSelf: 'flex-start' },
    row: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    label: { fontSize: 16, color: theme.colors.text, marginRight: 12 },
    switch: { marginLeft: 8 },
    input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8, width: 60, marginRight: 8, backgroundColor: '#fafafa', color: theme.colors.text },
    thresholdRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, width: '100%' },
    thresholdInputs: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    saveButton: { backgroundColor: theme.colors.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginLeft: 8, flexShrink: 0 },
    saveButtonText: { color: '#fff', fontWeight: 'bold' },
    savingText: { color: theme.colors.info, marginTop: 8 },
    towerSection: { width: '100%', marginBottom: 32 },
    towerName: { fontSize: 18, fontWeight: 'bold', color: theme.colors.primary, marginBottom: 8 },
    potsSection: { width: '100%', marginBottom: 24 },
    potCard: { backgroundColor: theme.colors.card, borderRadius: 16, padding: 18, marginBottom: 18, ...theme.shadows.md },
    potHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    potIconCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: theme.colors.success, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
    potName: { fontWeight: 'bold', color: theme.colors.primary, fontSize: 18 },
    statusChip: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 2, marginLeft: 10, backgroundColor: theme.colors.info },
    statusChipText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
    progressBarBg: { height: 8, borderRadius: 4, backgroundColor: theme.colors.border, marginVertical: 8, width: '100%' },
    progressBar: { height: 8, borderRadius: 4, backgroundColor: theme.colors.success },
    potRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
    potLabel: { color: theme.colors.textSecondary, fontSize: 14, marginRight: 6 },
    potValue: { color: theme.colors.text, fontSize: 14, fontWeight: 'bold' },
    potButtons: { flexDirection: 'row', marginTop: 12 },
    potButton: { flex: 1, backgroundColor: theme.colors.primary, padding: 12, borderRadius: 8, marginRight: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
    potButtonStop: { backgroundColor: theme.colors.error },
    potButtonText: { color: '#fff', fontWeight: 'bold', marginLeft: 6 },
    potButtonDisabled: { backgroundColor: theme.colors.textSecondary },
  });

  return (
  <View style={styles.container}>
      <LogoutButton />
      <ScrollView contentContainerStyle={styles.container}>
    <Text style={styles.title}>Control Panel</Text>
        {/* Mode Toggle */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mode</Text>
          <View style={styles.row}>
            <Text style={styles.label}>{autoMode ? 'Automatic' : 'Manual'}</Text>
            <Switch
              value={autoMode}
              onValueChange={() => setAutoMode(!autoMode)}
              style={styles.switch}
              thumbColor={autoMode ? theme.colors.success : theme.colors.error}
              trackColor={{ false: '#ccc', true: theme.colors.success }}
            />
          </View>
        </View>
        {/* Only show tower_01 */}
        {tower01 ? (
          <View key={tower01.key} style={styles.towerSection}>
            <Text style={styles.towerName}>{tower01.config.name}</Text>
            {/* All Pots Thresholds Card */}
            <View style={[styles.potCard, { marginBottom: 16 }]}> 
              <Text style={[styles.potName, { marginBottom: 8 }]}>All Pots Thresholds</Text>
              <View style={styles.thresholdRow}>
                <View style={styles.thresholdInputs}>
                  <Icon name="tune" size={16} color={theme.colors.textSecondary} style={{ marginRight: 4 }} />
                  <Text style={styles.potLabel}>Min:</Text>
                  <TextInput
                    style={styles.input}
                    value={String(allPotsThresholds[tower01.key]?.min ?? 30)}
                    onChangeText={v => setAllPotsThresholds(prev => ({ ...prev, [tower01.key]: { ...prev[tower01.key], min: v } }))}
                    keyboardType="numeric"
                  />
                  <Text style={styles.potLabel}>Max:</Text>
                  <TextInput
                    style={styles.input}
                    value={String(allPotsThresholds[tower01.key]?.max ?? 70)}
                    onChangeText={v => setAllPotsThresholds(prev => ({ ...prev, [tower01.key]: { ...prev[tower01.key], max: v } }))}
                    keyboardType="numeric"
                  />
                </View>
                <TouchableOpacity style={styles.saveButton} onPress={() => handleSaveAllPotsThresholds(tower01.key, tower01.pots.length)} disabled={savingAll[tower01.key]}>
                  <Text style={styles.saveButtonText}>{savingAll[tower01.key] ? 'Saving...' : 'Save'}</Text>
                </TouchableOpacity>
              </View>
            </View>
            {/* Per-pot controls */}
            <View style={styles.potsSection}>
              <Text style={styles.sectionTitle}>Pot Controls</Text>
              {tower01.pots && tower01.pots.length > 0 ? (
                tower01.pots.map((pot) => {
                  const moisture = typeof pot.soilMoisture === 'number' ? pot.soilMoisture : 0;
                  const statusColor = pot.watering ? theme.colors.info : theme.colors.success;
                  const loadingKey = `${tower01.key}_${pot.id}`;
                  return (
                    <View key={pot.id} style={styles.potCard}>
                      <View style={styles.potHeader}>
                        <View style={[styles.potIconCircle, { backgroundColor: statusColor }]}> 
                          <Icon name="eco" size={22} color="#fff" />
                        </View>
                        <Text style={styles.potName}>{pot.name}</Text>
                        <View style={[styles.statusChip, { backgroundColor: pot.watering ? theme.colors.info : theme.colors.success }]}> 
                          <Text style={styles.statusChipText}>{pot.watering ? 'Watering' : 'Idle'}</Text>
                        </View>
                      </View>
                      <View style={styles.progressBarBg}>
                        <View style={[styles.progressBar, { width: `${Math.min(100, Math.max(0, moisture))}%`, backgroundColor: moisture < (potThresholds[loadingKey]?.min ?? 30) ? theme.colors.error : moisture > (potThresholds[loadingKey]?.max ?? 70) ? theme.colors.warning : theme.colors.success }]} />
                      </View>
                      <View style={styles.potRow}>
                        <Icon name="opacity" size={18} color={moisture < (potThresholds[loadingKey]?.min ?? 30) ? theme.colors.error : moisture > (potThresholds[loadingKey]?.max ?? 70) ? theme.colors.warning : theme.colors.success} style={{ marginRight: 4 }} />
                        <Text style={styles.potLabel}>Moisture:</Text>
                        <Text style={styles.potValue}>{moisture.toFixed(1)}%</Text>
                      </View>
                      <View style={styles.potRow}>
                        <Icon name="history" size={16} color={theme.colors.textSecondary} style={{ marginRight: 4 }} />
                        <Text style={styles.potLabel}>Last Watered:</Text>
                        <Text style={styles.potValue}>
                          {pot.lastWatered ? new Date(pot.lastWatered).toLocaleString() : 'N/A'}
                        </Text>
                      </View>
                      {/* Per-pot threshold editing */}
                      <View style={styles.thresholdRow}>
                        <View style={styles.thresholdInputs}>
                          <Icon name="tune" size={16} color={theme.colors.textSecondary} style={{ marginRight: 4 }} />
                          <Text style={styles.potLabel}>Thresholds:</Text>
                          <TextInput
                            style={styles.input}
                            value={String(potThresholds[loadingKey]?.min ?? 30)}
                            onChangeText={v => handleThresholdChange(tower01.key, pot.id, 'min', v)}
                            keyboardType="numeric"
                          />
                          <Text style={styles.potLabel}>/</Text>
                          <TextInput
                            style={styles.input}
                            value={String(potThresholds[loadingKey]?.max ?? 70)}
                            onChangeText={v => handleThresholdChange(tower01.key, pot.id, 'max', v)}
                            keyboardType="numeric"
                          />
                        </View>
                        <TouchableOpacity style={styles.saveButton} onPress={() => handleSavePotThresholds(tower01.key, pot.id)} disabled={saving[loadingKey]}>
                          <Text style={styles.saveButtonText}>{saving[loadingKey] ? 'Saving...' : 'Save'}</Text>
    </TouchableOpacity>
                      </View>
                      {!autoMode && (
                        <View style={styles.potButtons}>
                          <TouchableOpacity
                            style={[styles.potButton, wateringLoading[loadingKey] && styles.potButtonDisabled]}
                            onPress={() => handleStartWatering(tower01.key, pot.id)}
                            disabled={pot.watering || wateringLoading[loadingKey]}
                          >
                            <Icon name="play-arrow" size={20} color="#fff" />
                            <Text style={styles.potButtonText}>{wateringLoading[loadingKey] && !pot.watering ? 'Starting...' : 'Start Watering'}</Text>
    </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.potButton, styles.potButtonStop, wateringLoading[loadingKey] && styles.potButtonDisabled]}
                            onPress={() => handleStopWatering(tower01.key, pot.id)}
                            disabled={!pot.watering || wateringLoading[loadingKey]}
                          >
                            <Icon name="stop" size={20} color="#fff" />
                            <Text style={styles.potButtonText}>{wateringLoading[loadingKey] && pot.watering ? 'Stopping...' : 'Stop Watering'}</Text>
    </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  );
                })
              ) : (
                <Text>No pots found.</Text>
              )}
            </View>
          </View>
        ) : (
          <Text style={{ margin: 32, textAlign: 'center' }}>tower_01 not found in RTDB.</Text>
        )}
        <Text style={styles.sectionTitle}>Watering History</Text>
        <WateringHistoryScreen />
      </ScrollView>
  </View>
);
};

export default ControlPanelScreen; 