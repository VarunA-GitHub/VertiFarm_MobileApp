import React from 'react';
import { TouchableOpacity, Alert, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../contexts/AuthContext';

const LogoutButton = ({ style }) => {
  const { logout } = useAuth();
  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout of VertiFarm?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };
  return (
    <TouchableOpacity style={[styles.logoutBtn, style]} onPress={handleLogout}>
      <Icon name="logout" size={26} color="#388e3c" />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  logoutBtn: {
    position: 'absolute',
    top: 18,
    right: 18,
    zIndex: 10,
    backgroundColor: '#e8f5e9',
    borderRadius: 20,
    padding: 6,
    elevation: 2,
  },
});

export default LogoutButton; 