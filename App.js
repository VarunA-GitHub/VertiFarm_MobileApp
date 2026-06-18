import App from './SrcVertiFarmApp/App';
import { LogBox } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { Platform } from 'react-native';

LogBox.ignoreLogs([
  'VirtualizedLists should never be nested',
]);

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

function AppWithNotifications() {
  useEffect(() => {
    Notifications.requestPermissionsAsync();
    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('alerts', {
        name: 'Alerts',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
  }, []);
  return <App />;
}

export default AppWithNotifications;