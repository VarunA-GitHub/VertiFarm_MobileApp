import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

const TowerManagementScreen = () => (
  <View style={styles.container}>
    <Text style={styles.title}>Tower Management</Text>
    <TouchableOpacity style={styles.button}>
      <Text style={styles.buttonText}>Add Tower</Text>
    </TouchableOpacity>
    <TouchableOpacity style={styles.button}>
      <Text style={styles.buttonText}>Remove Tower</Text>
    </TouchableOpacity>
    <View style={styles.card}>
      <Text>No towers found.</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  button: { backgroundColor: '#2e7d32', padding: 15, borderRadius: 8, width: '100%', alignItems: 'center', marginBottom: 10 },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  card: { backgroundColor: '#f5f5f5', borderRadius: 8, padding: 16, width: '100%', alignItems: 'center' },
});

export default TowerManagementScreen; 