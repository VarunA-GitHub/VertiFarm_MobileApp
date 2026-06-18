import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Button, Alert, Linking } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useFarming } from '../../contexts/FarmingContext';
import LogoutButton from '../../components/LogoutButton';

const SectionDivider = () => <View style={styles.divider} />;

const FarmingOverviewScreen = () => {
  const { firestoreError } = useAuth();
  const { rtdbError, wateringHistory, alerts, towers } = useFarming();
  const [sending, setSending] = useState(false);

  const errorMsg = firestoreError || rtdbError;

  const handleSendReport = () => {
    Alert.alert(
      'Send Error Report',
      'Do you want to send a report to VertiFarm support with error details?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send',
          onPress: () => {
            setSending(true);
            const subject = encodeURIComponent('VertiFarm App Error Report');
            const body = encodeURIComponent(
              `An error occurred in the VertiFarm app:\n\n${errorMsg}\n\nPlease investigate.`
            );
            const mailto = `mailto:vertifarmrvce@gmail.com?subject=${subject}&body=${body}`;
            Linking.openURL(mailto).finally(() => setSending(false));
          },
        },
      ]
    );
  };

  // Recent Activity logic
  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const recentWatering = (wateringHistory || []).filter(e => now - new Date(e.time).getTime() <= oneDayMs);
  const recentAlerts = (alerts || []).filter(a => now - new Date(a.timestamp).getTime() <= oneDayMs);
  const groupedWatering = {};
  recentWatering.forEach(e => {
    const key = `${e.towerKey}_${e.potId}`;
    if (!groupedWatering[key]) groupedWatering[key] = [];
    groupedWatering[key].push(e);
  });

  return (
  <ScrollView contentContainerStyle={styles.container}>
      <LogoutButton />
      <Text style={styles.welcome}>🌱 Welcome to VertiFarm!</Text>
      <SectionDivider />
      <Text style={styles.sectionTitle}>📱 About This Project</Text>
      <View style={styles.card}>
        <Text style={styles.cardText}>
          VertiFarm is a smart vertical farming management app that helps you monitor, control, and analyze your fully soil-based vertical towers in real time. Easily track soil moisture and other sensor data, automate watering, and optimize your growing environment for better yields—all with soil as the growing medium.
        </Text>
      </View>
      <SectionDivider />
      <Text style={styles.sectionTitle}>🌿 Benefits of Vertical Farming</Text>
      <View style={styles.card}>
        <Text style={styles.bullet}>{'\u2022'} Space-efficient and scalable</Text>
        <Text style={styles.bullet}>{'\u2022'} Uses up to 90% less water than traditional farming</Text>
        <Text style={styles.bullet}>{'\u2022'} Year-round crop production</Text>
        <Text style={styles.bullet}>{'\u2022'} Reduced need for pesticides</Text>
        <Text style={styles.bullet}>{'\u2022'} Automated monitoring and control</Text>
        <Text style={styles.bullet}>{'\u2022'} Higher yields per square meter</Text>
      </View>
      <SectionDivider />
      <Text style={styles.sectionTitle}>🛠️ How to Set Up VertiFarm Modules</Text>
      <View style={styles.card}>
        <Text style={styles.step}>1. Assemble your vertical tower and connect sensors (moisture, temperature, humidity, light).</Text>
        <Text style={styles.step}>2. Power on the tower and connect it to Wi-Fi.</Text>
        <Text style={styles.step}>3. Open the VertiFarm app and register/login.</Text>
        <Text style={styles.step}>4. Add your tower in the app (Highly Scalable).</Text>
        <Text style={styles.step}>5. Set moisture thresholds and choose auto/manual mode.</Text>
        <Text style={styles.step}>6. Monitor real-time data and control watering from Anywhere, Anytime, Hassle-Free.</Text>
      </View>
      <SectionDivider />
      <Text style={styles.sectionTitle}>🏢 Tower Status</Text>
      <View style={styles.card}>
        {errorMsg ? (
          <>
            <Text style={styles.errorMsg}>{errorMsg}</Text>
            <View style={styles.reportBtnWrap}>
              <Button color="#388e3c" title={sending ? 'Sending...' : 'Send Report'} onPress={handleSendReport} disabled={sending} />
            </View>
          </>
        ) : (
          <Text style={styles.operational}>All towers are operational.</Text>
        )}
      </View>
      <SectionDivider />
      <Text style={styles.sectionTitle}>🕒 Recent Activity</Text>
      <View style={styles.card}>
        {recentWatering.length === 0 && recentAlerts.length === 0 ? (
          <Text style={styles.noActivity}>No recent watering or alerts in the past 24 hours.</Text>
        ) : (
          <>
            {Object.entries(groupedWatering).map(([key, events]) => {
              const [towerKey, potId] = key.split('_');
              const tower = (towers || []).find(t => t.key === towerKey);
              const potName = events[0]?.potName || `Pot ${Number(potId) + 1}`;
              const cycles = [];
              let lastStart = null;
              let lastMoisture = null;
              events.forEach(ev => {
                if (ev.event === 'start') {
                  lastStart = ev;
                  lastMoisture = ev.moisture;
                } else if (ev.event === 'stop' && lastStart) {
                  const duration = (new Date(ev.time) - new Date(lastStart.time)) / 1000;
                  const moistureChange = (ev.moisture ?? 0) - (lastMoisture ?? 0);
                  cycles.push({
                    start: lastStart,
                    stop: ev,
                    duration,
                    moistureChange
                  });
                  lastStart = null;
                  lastMoisture = null;
                }
              });
              return (
                <View key={key} style={styles.activityBlock}>
                  <Text style={styles.activityTitle}>{tower?.config?.name || towerKey} - {potName}</Text>
                  {cycles.length === 0 ? (
                    <Text style={styles.noCycles}>No complete watering cycles in past 24h.</Text>
                  ) : (
                    cycles.map((c, idx) => (
                      <Text key={idx} style={styles.activityLog}>
                        • {new Date(c.start.time).toLocaleTimeString()} - {new Date(c.stop.time).toLocaleTimeString()} | Duration: {c.duration.toFixed(1)}s | Moisture Δ: {c.moistureChange.toFixed(1)}%
                      </Text>
                    ))
                  )}
                </View>
              );
            })}
            {recentAlerts.length > 0 && (
              <View style={styles.alertBlock}>
                <Text style={styles.alertTitle}>Alerts (past 24h):</Text>
                {recentAlerts.map(a => (
                  <Text key={a.id} style={[styles.alertLog, a.severity === 'warning' ? styles.alertWarning : a.severity === 'error' ? styles.alertError : null]}>
                    • {a.type}: {a.message} ({new Date(a.timestamp).toLocaleTimeString()})
                  </Text>
                ))}
              </View>
            )}
          </>
        )}
      </View>
      <View style={{ height: 24 }} />
  </ScrollView>
);
};

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#f8fafc' },
  welcome: { fontSize: 20, fontWeight: '600', color: '#388e3c', textAlign: 'center', marginBottom: 8 },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 10, color: '#222', textAlign: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: 18, marginBottom: 10, color: '#388e3c', letterSpacing: 0.2 },
  card: { backgroundColor: '#e8f5e9', borderRadius: 12, padding: 16, marginBottom: 18, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  cardText: { fontSize: 15, color: '#222', lineHeight: 22 },
  bullet: { fontSize: 15, marginLeft: 16, marginBottom: 2, color: '#222' },
  step: { fontSize: 15, marginLeft: 16, marginBottom: 2, color: '#222' },
  divider: { height: 1, backgroundColor: '#d0e2d8', marginVertical: 8, borderRadius: 1 },
  errorMsg: { color: '#d32f2f', marginBottom: 10, fontWeight: 'bold', fontSize: 15 },
  operational: { color: '#388e3c', fontWeight: 'bold', fontSize: 15 },
  reportBtnWrap: { marginTop: 4, alignSelf: 'flex-start' },
  noActivity: { color: '#888', fontSize: 14, textAlign: 'center', marginVertical: 8 },
  activityBlock: { backgroundColor: '#f1f8e9', borderRadius: 8, padding: 10, marginBottom: 10 },
  activityTitle: { fontWeight: 'bold', color: '#222', marginBottom: 2, fontSize: 15 },
  activityLog: { fontSize: 14, marginLeft: 16, color: '#333', marginBottom: 1 },
  noCycles: { color: '#888', fontSize: 13, marginLeft: 16, marginBottom: 2 },
  alertBlock: { backgroundColor: '#fff3e0', borderRadius: 8, padding: 10, marginTop: 8 },
  alertTitle: { fontWeight: 'bold', color: '#b26a00', marginBottom: 2, fontSize: 15 },
  alertLog: { fontSize: 14, marginLeft: 16, color: '#b26a00', marginBottom: 1 },
  alertWarning: { color: '#fbc02d' },
  alertError: { color: '#d32f2f' },
});

export default FarmingOverviewScreen; 