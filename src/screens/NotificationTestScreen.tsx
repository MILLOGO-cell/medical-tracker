import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from '../hooks/useApp';
import { Card, AppText, Button } from '../components';
import { Ionicons } from '@expo/vector-icons';

const NotificationTestScreen = () => {
  const { colors, spacing } = useApp();
  const [permissionStatus, setPermissionStatus] = useState<string>('unknown');
  const [scheduledNotifs, setScheduledNotifs] = useState<any[]>([]);
  const [storageTest, setStorageTest] = useState<string>('');

  useEffect(() => {
    checkPermissions();
    loadScheduledNotifications();
    testAsyncStorage();
  }, []);

  const checkPermissions = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setPermissionStatus(status);
  };

  const requestPermissions = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    setPermissionStatus(status);
    Alert.alert('Permissions', `Status: ${status}`);
  };

  const loadScheduledNotifications = async () => {
    try {
      const notifs = await Notifications.getAllScheduledNotificationsAsync();
      setScheduledNotifs(notifs);
      console.log('Notifications planifiees:', notifs.length);
    } catch (error) {
      console.error('Erreur chargement notifications:', error);
    }
  };

  const testAsyncStorage = async () => {
    try {
      const stored = await AsyncStorage.getItem('@notifications_history');
      setStorageTest(stored || 'Vide');
      console.log('AsyncStorage test:', stored);
    } catch (error) {
      console.error('Erreur AsyncStorage:', error);
    }
  };

  const writeTestToStorage = async () => {
    try {
      const testData = {
        id: Date.now().toString(),
        title: 'Test manuel',
        body: 'Ceci est un test',
        timestamp: Date.now(),
        read: false,
      };
      
      const stored = await AsyncStorage.getItem('@notifications_history');
      const notifications = stored ? JSON.parse(stored) : [];
      const updated = [testData, ...notifications];
      
      await AsyncStorage.setItem('@notifications_history', JSON.stringify(updated));
      
      Alert.alert('Succès', 'Données écrites dans AsyncStorage');
      await testAsyncStorage();
    } catch (error) {
      Alert.alert('Erreur', String(error));
    }
  };

  const clearStorage = async () => {
    try {
      await AsyncStorage.removeItem('@notifications_history');
      Alert.alert('Succès', 'AsyncStorage vidé');
      await testAsyncStorage();
    } catch (error) {
      Alert.alert('Erreur', String(error));
    }
  };

  const scheduleTestNotification = async (seconds: number) => {
    try {
      console.log(`Planification notification dans ${seconds} secondes...`);
      
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Test de notification',
          body: `Cette notification etait programmee pour ${seconds} secondes`,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
          data: { test: true },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds,
        },
      });

      console.log('Notification planifiee avec ID:', id);
      Alert.alert('Succès', `Notification planifiee!\nID: ${id}\nDans ${seconds} secondes`);
      await loadScheduledNotifications();
    } catch (error) {
      console.error('Erreur planification:', error);
      Alert.alert('Erreur', String(error));
    }
  };

  const cancelAllNotifications = async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      Alert.alert('Succès', 'Toutes les notifications ont ete annulees');
      await loadScheduledNotifications();
    } catch (error) {
      Alert.alert('Erreur', String(error));
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}>
        <Card style={{ marginBottom: spacing.md }}>
          <AppText variant="h2" style={{ marginBottom: spacing.sm }}>
            État des permissions
          </AppText>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm }}>
            <Ionicons 
              name={permissionStatus === 'granted' ? 'checkmark-circle' : 'close-circle'} 
              size={24} 
              color={permissionStatus === 'granted' ? '#34C759' : '#FF3B30'} 
            />
            <AppText style={{ marginLeft: spacing.sm }}>
              Status: {permissionStatus}
            </AppText>
          </View>
          {permissionStatus !== 'granted' && (
            <Button
              title="Demander les permissions"
              onPress={requestPermissions}
              fullWidth
            />
          )}
        </Card>

        <Card style={{ marginBottom: spacing.md, backgroundColor: '#FF950010' }}>
          <AppText variant="h2" style={{ marginBottom: spacing.sm }}>
            Test AsyncStorage
          </AppText>
          <AppText variant="caption" color={colors.textSecondary} style={{ marginBottom: spacing.sm }}>
            Contenu actuel: {storageTest}
          </AppText>
          <Button
            title="Ecrire test dans storage"
            onPress={writeTestToStorage}
            fullWidth
            style={{ marginBottom: spacing.sm }}
          />
          <Button
            title="Rafraichir storage"
            onPress={testAsyncStorage}
            variant="secondary"
            fullWidth
            style={{ marginBottom: spacing.sm }}
          />
          <Button
            title="Vider storage"
            onPress={clearStorage}
            variant="danger"
            fullWidth
          />
        </Card>

        <Card style={{ marginBottom: spacing.md }}>
          <AppText variant="h2" style={{ marginBottom: spacing.sm }}>
            Notifications planifiees
          </AppText>
          <AppText variant="h1" style={{ color: colors.primary, marginBottom: spacing.sm }}>
            {scheduledNotifs.length}
          </AppText>
          <Button
            title="Actualiser"
            onPress={loadScheduledNotifications}
            variant="secondary"
            fullWidth
          />
        </Card>

        <Card style={{ marginBottom: spacing.md }}>
          <AppText variant="h2" style={{ marginBottom: spacing.md }}>
            Tests rapides
          </AppText>
          
          <Button
            title="Test dans 5 secondes"
            onPress={() => scheduleTestNotification(5)}
            icon={<Ionicons name="time" size={20} color="#FFFFFF" />}
            fullWidth
            style={{ marginBottom: spacing.sm }}
          />

          <Button
            title="Test dans 30 secondes"
            onPress={() => scheduleTestNotification(30)}
            icon={<Ionicons name="timer" size={20} color="#FFFFFF" />}
            fullWidth
            style={{ marginBottom: spacing.sm }}
          />

          <Button
            title="Annuler toutes les notifications"
            onPress={cancelAllNotifications}
            variant="danger"
            icon={<Ionicons name="trash" size={20} color="#FFFFFF" />}
            fullWidth
          />
        </Card>

        <Card style={{ backgroundColor: colors.primary + '10' }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <Ionicons name="information-circle" size={24} color={colors.primary} />
            <View style={{ flex: 1, marginLeft: spacing.sm }}>
              <AppText style={{ color: colors.primary, lineHeight: 20 }}>
                Les notifications locales fonctionnent dans Expo Go. Si elles ne s'affichent pas :
                {'\n'}• Verifiez les permissions systeme
                {'\n'}• Ne fermez pas l'app de force
                {'\n'}• Attendez le temps indique
              </AppText>
            </View>
          </View>
        </Card>

        {scheduledNotifs.length > 0 && (
          <Card style={{ marginTop: spacing.md }}>
            <AppText variant="h2" style={{ marginBottom: spacing.sm }}>
              Details des notifications
            </AppText>
            {scheduledNotifs.map((notif, index) => (
              <View 
                key={index} 
                style={{ 
                  marginBottom: spacing.sm, 
                  padding: spacing.sm, 
                  backgroundColor: colors.background, 
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: colors.border
                }}
              >
                <AppText variant="caption" color={colors.textSecondary}>
                  ID: {notif.identifier}
                </AppText>
                <AppText variant="body" style={{ marginTop: 4 }}>
                  {notif.content?.title || 'Sans titre'}
                </AppText>
                <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: 4 }}>
                  {notif.content?.body || 'Sans contenu'}
                </AppText>
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  }
});

export default NotificationTestScreen;