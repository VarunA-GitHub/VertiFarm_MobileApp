import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { useFarming } from '../../contexts/FarmingContext';
import { useTheme } from '../../contexts/ThemeContext';
import { LineChart } from 'react-native-chart-kit';
import LogoutButton from '../../components/LogoutButton';

const PERIODS = [
  { label: 'Hour', ms: 60 * 60 * 1000 },
  { label: 'Day', ms: 24 * 60 * 60 * 1000 },
  { label: 'Month', ms: 30 * 24 * 60 * 60 * 1000 },
  { label: 'Year', ms: 365 * 24 * 60 * 60 * 1000 },
  { label: 'All', ms: Infinity }
];

const SensorAnalyticsScreen = () => {
  const { towers, wateringHistory } = useFarming();
  const { theme } = useTheme();
  const [periodIdx, setPeriodIdx] = React.useState(1); // Default: Day
  const now = Date.now();
  const period = PERIODS[periodIdx];

  const chartWidth = Dimensions.get('window').width - 60;
  const chartConfig = {
    backgroundColor: '#fff',
    backgroundGradientFrom: '#fff',
    backgroundGradientTo: '#fff',
    decimalPlaces: 1,
    color: (opacity = 1) => theme.colors.primary,
    labelColor: (opacity = 1) => theme.colors.text,
    style: { borderRadius: 12 },
    propsForDots: { r: '3', strokeWidth: '2', stroke: theme.colors.info },
  };

  const PeriodSelector = () => (
    <View style={{ flexDirection: 'row', marginBottom: 16, flexWrap: 'wrap' }}>
      {PERIODS.map((p, idx) => (
        <TouchableOpacity
          key={p.label}
          style={{
            padding: 8,
            marginRight: 8,
            marginBottom: 8,
            borderRadius: 8,
            backgroundColor: idx === periodIdx ? theme.colors.primary : '#eee',
          }}
          onPress={() => setPeriodIdx(idx)}
        >
          <Text style={{ color: idx === periodIdx ? '#fff' : '#333', fontWeight: 'bold' }}>{p.label}</Text>
        </TouchableOpacity>
      ))}
  </View>
);

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    contentContainer: { padding: 20 },
    header: { fontSize: 22, fontWeight: 'bold', color: theme.colors.primary, textAlign: 'center', marginBottom: 8 },
    title: { fontSize: 26, fontWeight: 'bold', marginBottom: 10, color: theme.colors.primary, textAlign: 'center' },
    divider: { height: 1, backgroundColor: '#d0e2d8', marginVertical: 12, borderRadius: 1 },
    card: { backgroundColor: '#e8f5e9', borderRadius: 14, padding: 18, width: '100%', marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
    label: { color: theme.colors.textSecondary, fontSize: 15, marginTop: 2 },
    value: { color: theme.colors.text, fontSize: 19, fontWeight: 'bold' },
    trend: { fontWeight: 'bold', color: theme.colors.info, fontSize: 15 },
    moistureRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
    moistureDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: theme.colors.success, marginRight: 4 },
    trendRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
    note: { color: '#888', fontSize: 13, marginTop: 18, textAlign: 'center', fontStyle: 'italic' },
    chartBlock: { backgroundColor: '#f1f8e9', borderRadius: 10, padding: 10, marginBottom: 14, marginLeft: 8, marginRight: 8 },
    towerTitle: { fontSize: 20, fontWeight: 'bold', color: theme.colors.primary, marginBottom: 8, marginLeft: -4 },
    potRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4, marginLeft: 8 },
    statRow: { marginLeft: 8, marginBottom: 8 },
  });

  // SectionDivider must be defined here to access styles
  const SectionDivider = () => <View style={styles.divider} />;

  if (!towers || towers.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Sensor Analytics</Text>
        <Text>No towers found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <LogoutButton />
      <Text style={styles.header}>📊 Sensor Analytics</Text>
      <SectionDivider />
      <PeriodSelector />
      {towers.map((tower, idx) => {
        // Gather all events for this tower's pots
        const towerEvents = wateringHistory.filter(e => e.towerKey === tower.key);
        // Filter by selected period
        const filteredEvents = towerEvents.filter(e => now - new Date(e.time).getTime() <= period.ms).slice(0, 50).reverse();
        // Sensor arrays
        const moistureArr = filteredEvents.map(e => typeof e.moisture === 'number' ? e.moisture : null).filter(v => v !== null);
        const tempArr = filteredEvents.map(e => typeof e.temperature === 'number' ? e.temperature : (tower.config.sensors?.temp ?? null)).filter(v => v !== null);
        const humidityArr = filteredEvents.map(e => typeof e.humidity === 'number' ? e.humidity : (tower.config.sensors?.humidity ?? null)).filter(v => v !== null);
        const lightArr = filteredEvents.map(e => typeof e.light === 'number' ? e.light : (tower.config.sensors?.light ?? null)).filter(v => v !== null);
        // Stats helpers
        const stat = arr => arr.length ? { min: Math.min(...arr), max: Math.max(...arr), avg: arr.reduce((a, b) => a + b, 0) / arr.length } : { min: '-', max: '-', avg: '-' };
        const moistureStats = stat(moistureArr);
        const tempStats = stat(tempArr);
        const humidityStats = stat(humidityArr);
        const lightStats = stat(lightArr);
        // Get last 10 moisture events for trend
        const moistureEvents = towerEvents.filter(e => typeof e.moisture === 'number').slice(0, 10).reverse();
        const moistureTrend = moistureEvents.map(e => e.moisture);
        // Calculate summary
        const lastEvent = towerEvents[0];
        // Average current soil moisture across pots
        const avgSoilMoisture = tower.pots && tower.pots.length > 0 ?
          tower.pots.reduce((sum, p) => sum + (p.soilMoisture || 0), 0) / tower.pots.length : 0;
        const lastMoisture = lastEvent?.moisture ?? avgSoilMoisture;
        const wateringCount24h = towerEvents.filter(e => {
          const t = new Date(e.time).getTime();
          return Date.now() - t < 24 * 60 * 60 * 1000 && e.event === 'start';
        }).length;
        const trend =
          moistureTrend.length > 1
            ? moistureTrend[moistureTrend.length - 1] > moistureTrend[0]
              ? 'Rising'
              : moistureTrend[moistureTrend.length - 1] < moistureTrend[0]
              ? 'Falling'
              : 'Stable'
            : 'N/A';
        return (
          <View key={tower.key} style={styles.card}>
            <Text style={styles.towerTitle}>🌱 {tower.config.name}</Text>
            <Text style={styles.label}>Current Soil Moisture (avg)</Text>
            <View style={styles.moistureRow}>
              <View style={styles.moistureDot} />
              <Text style={styles.value}>{lastMoisture?.toFixed(1) ?? 'N/A'}%</Text>
            </View>
            <Text style={styles.label}>Pot Moisture Levels</Text>
            {tower.pots.map((pot) => (
              <View key={pot.id} style={styles.potRow}>
                <Text style={{ width: 80 }}>{pot.name}:</Text>
                <View style={styles.moistureDot} />
                <Text style={styles.value}>{pot.soilMoisture?.toFixed(1) ?? 'N/A'}%</Text>
              </View>
            ))}
            {/* Per-pot moisture charts */}
            {tower.pots.map((pot) => {
              const potEvents = wateringHistory
                .filter(e => e.towerKey === tower.key && e.potId === pot.id)
                .filter(e => now - new Date(e.time).getTime() <= period.ms)
                .slice(0, 50)
                .reverse();
              const potMoistureArr = potEvents.map(e => typeof e.moisture === 'number' ? e.moisture : null).filter(v => v !== null);
              return (
                <View key={pot.id + '_chart'} style={styles.chartBlock}>
                  <Text style={[styles.label, { marginBottom: 4 }]}>{pot.name} Moisture (last {potMoistureArr.length} events)</Text>
                  <LineChart
                    data={{
                      labels: potEvents.map(e => new Date(e.time).toLocaleTimeString()),
                      datasets: [{ data: potMoistureArr.length ? potMoistureArr : [0] }],
                    }}
                    width={chartWidth - 32}
                    height={120}
                    chartConfig={chartConfig}
                    bezier
                    style={{ borderRadius: 8 }}
                  />
                </View>
              );
            })}
            <Text style={styles.label}>Last Watering Event</Text>
            <Text style={styles.value}>{lastEvent ? new Date(lastEvent.time).toLocaleString() : 'N/A'}</Text>
            <Text style={styles.label}>Watering Frequency (24h)</Text>
            <Text style={styles.value}>{wateringCount24h}</Text>
            <Text style={styles.label}>Moisture Trend</Text>
            <View style={styles.trendRow}>
              <Text style={styles.trend}>{trend}</Text>
            </View>
            <Text style={styles.label}>Moisture (last {moistureArr.length} events)</Text>
            <View style={styles.chartBlock}>
              <LineChart
                data={{
                  labels: filteredEvents.map(e => new Date(e.time).toLocaleTimeString()),
                  datasets: [{ data: moistureArr.length ? moistureArr : [0] }],
                }}
                width={chartWidth - 32}
                height={120}
                chartConfig={chartConfig}
                bezier
                style={{ borderRadius: 8 }}
              />
            </View>
            <Text style={styles.statRow}>Min: {moistureStats.min}  Max: {moistureStats.max}  Avg: {moistureStats.avg !== '-' ? moistureStats.avg.toFixed(1) : '-'}</Text>
            <Text style={styles.label}>Temperature (last {tempArr.length} events)</Text>
            <View style={styles.chartBlock}>
              <LineChart
                data={{
                  labels: filteredEvents.map(e => new Date(e.time).toLocaleTimeString()),
                  datasets: [{ data: tempArr.length ? tempArr : [0] }],
                }}
                width={chartWidth - 32}
                height={120}
                chartConfig={chartConfig}
                bezier
                style={{ borderRadius: 8 }}
              />
            </View>
            <Text style={styles.statRow}>Min: {tempStats.min}  Max: {tempStats.max}  Avg: {tempStats.avg !== '-' ? tempStats.avg.toFixed(1) : '-'}</Text>
            <Text style={styles.label}>Humidity (last {humidityArr.length} events)</Text>
            <View style={styles.chartBlock}>
              <LineChart
                data={{
                  labels: filteredEvents.map(e => new Date(e.time).toLocaleTimeString()),
                  datasets: [{ data: humidityArr.length ? humidityArr : [0] }],
                }}
                width={chartWidth - 32}
                height={120}
                chartConfig={chartConfig}
                bezier
                style={{ borderRadius: 8 }}
              />
            </View>
            <Text style={styles.statRow}>Min: {humidityStats.min}  Max: {humidityStats.max}  Avg: {humidityStats.avg !== '-' ? humidityStats.avg.toFixed(1) : '-'}</Text>
            <Text style={styles.label}>Light (last {lightArr.length} events)</Text>
            <View style={styles.chartBlock}>
              <LineChart
                data={{
                  labels: filteredEvents.map(e => new Date(e.time).toLocaleTimeString()),
                  datasets: [{ data: lightArr.length ? lightArr : [0] }],
                }}
                width={chartWidth - 32}
                height={120}
                chartConfig={chartConfig}
                bezier
                style={{ borderRadius: 8 }}
              />
            </View>
            <Text style={styles.statRow}>Min: {lightStats.min}  Max: {lightStats.max}  Avg: {lightStats.avg !== '-' ? lightStats.avg.toFixed(1) : '-'}</Text>
            {idx < towers.length - 1 && <SectionDivider />}
          </View>
        );
      })}
      <Text style={styles.note}>* Analytics are based on watering history and current sensor data. Charts and stats update with your selected time period.</Text>
      <View style={{ height: 24 }} />
    </ScrollView>
  );
};

export default SensorAnalyticsScreen; 