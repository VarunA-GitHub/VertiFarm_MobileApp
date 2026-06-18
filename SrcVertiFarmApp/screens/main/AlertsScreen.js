import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ScrollView, TextInput, Modal, Pressable } from 'react-native';
import { useFarming } from '../../contexts/FarmingContext';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../../contexts/AuthContext';
import LogoutButton from '../../components/LogoutButton';

const severityIcon = {
  info: { name: 'info', color: '#2196f3' },
  warning: { name: 'warning', color: '#ff9800' },
  error: { name: 'error', color: '#f44336' },
  critical: { name: 'report-problem', color: '#b71c1c' },
};

const typeIcon = {
  'Soil Moisture': 'opacity',
  Temperature: 'thermostat',
  Humidity: 'water-drop',
  Light: 'wb-sunny',
  System: 'settings',
  Custom: 'notifications',
};

const ALL_TYPES = ['All', 'Soil Moisture', 'Temperature', 'Humidity', 'Light', 'System', 'Custom'];
const ALL_SEVERITIES = ['All', 'info', 'warning', 'error', 'critical'];

const AlertsScreen = () => {
  const { alerts, markAlertAsRead, deleteAlert } = useFarming();
  const { logout } = useAuth();
  const [typeFilter, setTypeFilter] = React.useState('All');
  const [severityFilter, setSeverityFilter] = React.useState('All');
  const [search, setSearch] = React.useState('');
  const [modalVisible, setModalVisible] = React.useState(false);
  const [selectedAlert, setSelectedAlert] = React.useState(null);
  // Sort alerts by timestamp (most recent first)
  const sortedAlerts = [...(alerts || [])].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  const filteredAlerts = sortedAlerts.filter(a =>
    (typeFilter === 'All' || a.type === typeFilter) &&
    (severityFilter === 'All' || a.severity === severityFilter) &&
    (a.message.toLowerCase().includes(search.toLowerCase()) || a.type.toLowerCase().includes(search.toLowerCase()))
  );

  const handleDelete = (id) => {
    Alert.alert('Delete Alert', 'Are you sure you want to delete this alert?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteAlert(id) },
    ]);
  };

  const handleMarkAllRead = () => {
    sortedAlerts.forEach(a => { if (!a.read) markAlertAsRead(a.id); });
  };

  const handleDeleteAll = () => {
    Alert.alert('Delete All Alerts', 'Are you sure you want to delete all alerts?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete All', style: 'destructive', onPress: () => sortedAlerts.forEach(a => deleteAlert(a.id)) },
    ]);
  };

  const handleAlertPress = (item) => {
    if (!item.read) markAlertAsRead(item.id);
    setSelectedAlert(item);
    setModalVisible(true);
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout of VertiFarm?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  const renderAlert = ({ item }) => {
    const sev = severityIcon[item.severity] || severityIcon.info;
    const iconName = typeIcon[item.type] || 'notifications';
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => handleAlertPress(item)}
        onLongPress={() => handleDelete(item.id)}
      >
        <View style={[styles.card, styles[`severity_${item.severity}`], item.read && styles.readCard]}>
          <View style={styles.row}>
            <Icon name={iconName} size={22} color={sev.color} style={{ marginRight: 8 }} />
            <Text style={[styles.type, !item.read && styles.unreadType]}>{item.type}</Text>
            {!item.read && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.message}>{item.message}</Text>
          <View style={styles.row}>
            <Icon name={sev.name} size={16} color={sev.color} style={{ marginRight: 4 }} />
            <Text style={[styles.severity, { color: sev.color }]}>{item.severity.toUpperCase()}</Text>
            <Text style={styles.timestamp}> · {new Date(item.timestamp).toLocaleString()}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderChip = (label, selected, onPress, color) => (
    <TouchableOpacity
      key={label}
      style={[styles.chip, selected && { backgroundColor: color || '#388e3c' }]}
      onPress={onPress}
    >
      <Text style={[styles.chipText, selected && { color: '#fff', fontWeight: 'bold' }]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
  <View style={styles.container}>
      <LogoutButton />
    <Text style={styles.title}>Alerts</Text>
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.actionBtn, alerts.length === 0 && styles.actionBtnDisabled]}
          onPress={handleMarkAllRead}
          disabled={alerts.length === 0}
        >
          <Icon name="done-all" size={18} color={alerts.length === 0 ? '#aaa' : '#388e3c'} />
          <Text style={[styles.actionBtnText, alerts.length === 0 && { color: '#aaa' }]}>Mark all as read</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, alerts.length === 0 && styles.actionBtnDisabled]}
          onPress={handleDeleteAll}
          disabled={alerts.length === 0}
        >
          <Icon name="delete-sweep" size={18} color={alerts.length === 0 ? '#aaa' : '#d32f2f'} />
          <Text style={[styles.actionBtnText, alerts.length === 0 && { color: '#aaa' }]}>Delete all</Text>
        </TouchableOpacity>
      </View>
      <TextInput
        style={styles.search}
        placeholder="Search alerts..."
        value={search}
        onChangeText={setSearch}
        placeholderTextColor="#888"
      />
      {/* Type filter chips */}
      <View style={styles.chipWrap}>
        {ALL_TYPES.map(type =>
          renderChip(type, type === typeFilter, () => setTypeFilter(type), '#2196f3')
        )}
      </View>
      {/* Severity filter chips */}
      <View style={[styles.chipWrap, { marginBottom: 12 }]}>
        {ALL_SEVERITIES.map(sev =>
          renderChip(sev.charAt(0).toUpperCase() + sev.slice(1), sev === severityFilter, () => setSeverityFilter(sev),
            sev === 'info' ? '#2196f3' : sev === 'warning' ? '#ff9800' : sev === 'error' ? '#f44336' : sev === 'critical' ? '#b71c1c' : '#388e3c')
        )}
      </View>
      {alerts.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={{ fontSize: 48, marginBottom: 8 }}>🎉</Text>
          <Text style={styles.emptyText}>No alerts! Your system is running smoothly.</Text>
        </View>
      ) : filteredAlerts.length === 0 ? (
    <View style={styles.card}>
          <Text>No alerts match your filter.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredAlerts}
          renderItem={renderAlert}
          keyExtractor={item => item.id}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
      {/* Alert Details Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Alert Details</Text>
            {selectedAlert && (
              <>
                <View style={styles.row}>
                  <Icon name={typeIcon[selectedAlert.type] || 'notifications'} size={22} color={severityIcon[selectedAlert.severity]?.color || '#2196f3'} style={{ marginRight: 8 }} />
                  <Text style={styles.type}>{selectedAlert.type}</Text>
                </View>
                <Text style={styles.modalLabel}>Message:</Text>
                <Text style={styles.modalValue}>{selectedAlert.message}</Text>
                <Text style={styles.modalLabel}>Severity:</Text>
                <Text style={[styles.modalValue, { color: severityIcon[selectedAlert.severity]?.color || '#2196f3' }]}>{selectedAlert.severity.toUpperCase()}</Text>
                <Text style={styles.modalLabel}>Timestamp:</Text>
                <Text style={styles.modalValue}>{new Date(selectedAlert.timestamp).toLocaleString()}</Text>
                <Text style={styles.modalLabel}>Alert ID:</Text>
                <Text style={styles.modalValue}>{selectedAlert.id}</Text>
              </>
            )}
            <Pressable style={styles.closeBtn} onPress={() => setModalVisible(false)}>
              <Text style={styles.closeBtnText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
  </View>
);
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', width: 340, maxWidth: '100%', marginBottom: 8 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#e8f5e9', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8 },
  actionBtnDisabled: { opacity: 0.5 },
  actionBtnText: { marginLeft: 6, fontSize: 14, color: '#388e3c', fontWeight: 'bold' },
  search: { width: 340, maxWidth: '100%', backgroundColor: '#f5f5f5', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8, fontSize: 15, marginBottom: 10, color: '#222' },
  card: { backgroundColor: '#f5f5f5', borderRadius: 8, padding: 16, width: 340, maxWidth: '100%', marginBottom: 14, alignItems: 'flex-start' },
  readCard: { opacity: 0.6 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  type: { fontWeight: 'bold', fontSize: 16, marginBottom: 2 },
  unreadType: { fontWeight: 'bold', color: '#222' },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2196f3', marginLeft: 6 },
  message: { fontSize: 15, marginBottom: 6, marginLeft: 2 },
  severity: { fontWeight: 'bold', fontSize: 13, marginRight: 4 },
  timestamp: { fontSize: 12, color: '#888', marginLeft: 2 },
  chip: { backgroundColor: '#e0e0e0', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6, marginRight: 8, marginBottom: 2 },
  chipText: { fontSize: 14, color: '#333' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', borderRadius: 12, padding: 24, width: 340, maxWidth: '90%', alignItems: 'flex-start', elevation: 4 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 12, alignSelf: 'center' },
  modalLabel: { fontWeight: 'bold', marginTop: 8, marginBottom: 2, color: '#388e3c' },
  modalValue: { fontSize: 15, color: '#222', marginBottom: 2 },
  closeBtn: { alignSelf: 'center', marginTop: 18, backgroundColor: '#388e3c', borderRadius: 8, paddingHorizontal: 24, paddingVertical: 8 },
  closeBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  severity_info: { borderLeftWidth: 4, borderLeftColor: '#2196f3' },
  severity_warning: { borderLeftWidth: 4, borderLeftColor: '#ff9800' },
  severity_error: { borderLeftWidth: 4, borderLeftColor: '#f44336' },
  severity_critical: { borderLeftWidth: 4, borderLeftColor: '#b71c1c' },
  emptyState: { alignItems: 'center', marginTop: 40 },
  emptyText: { fontSize: 16, color: '#388e3c', fontWeight: 'bold', textAlign: 'center', marginTop: 4 },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
    justifyContent: 'flex-start',
    width: 340,
    maxWidth: '100%',
  },
});

export default AlertsScreen; 