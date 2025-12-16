import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTIFICATION_IDS_KEY = '@treatment_notification_ids';

interface NotificationMapping {
  [treatmentId: string]: string[];
}

interface TreatmentNotificationData extends Record<string, unknown> {
  treatmentId: string;
  clientName: string;
  time: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  notes?: string;
}

class TreatmentRemindersService {
  private async getNotificationIds(treatmentId: string): Promise<string[]> {
    try {
      const stored = await AsyncStorage.getItem(NOTIFICATION_IDS_KEY);
      if (stored) {
        const mapping: NotificationMapping = JSON.parse(stored);
        return mapping[treatmentId] || [];
      }
      return [];
    } catch (error) {
      console.error('Error getting notification IDs:', error);
      return [];
    }
  }

  private async saveNotificationIds(treatmentId: string, notificationIds: string[]): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem(NOTIFICATION_IDS_KEY);
      const mapping: NotificationMapping = stored ? JSON.parse(stored) : {};
      mapping[treatmentId] = notificationIds;
      await AsyncStorage.setItem(NOTIFICATION_IDS_KEY, JSON.stringify(mapping));
    } catch (error) {
      console.error('Error saving notification IDs:', error);
    }
  }

  private async removeNotificationIds(treatmentId: string): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem(NOTIFICATION_IDS_KEY);
      if (stored) {
        const mapping: NotificationMapping = JSON.parse(stored);
        delete mapping[treatmentId];
        await AsyncStorage.setItem(NOTIFICATION_IDS_KEY, JSON.stringify(mapping));
      }
    } catch (error) {
      console.error('Error removing notification IDs:', error);
    }
  }

  async scheduleTreatmentReminders(
    treatmentId: string,
    clientName: string,
    dosageTimes: string[],
    startDate: string,
    endDate: string,
    notes?: string | null
  ): Promise<string[]> {
    const notificationIds: string[] = [];
    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    
    const durationDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    for (let date = new Date(Math.max(start.getTime(), today.getTime())); date <= end; date.setDate(date.getDate() + 1)) {
      for (const time of dosageTimes) {
        const [hours, minutes] = time.split(':').map(Number);
        const notificationDate = new Date(date);
        notificationDate.setHours(hours, minutes, 0, 0);

        if (notificationDate > new Date()) {
          try {
            const secondsUntilNotification = Math.floor((notificationDate.getTime() - Date.now()) / 1000);
            
            const notificationData: TreatmentNotificationData = {
              treatmentId,
              clientName,
              time,
              startDate,
              endDate,
              durationDays,
              notes: notes || undefined
            };
            
            const id = await Notifications.scheduleNotificationAsync({
              content: {
                title: 'Rappel de traitement',
                body: `Il est temps de prendre votre traitement (${clientName})`,
                sound: true,
                priority: Notifications.AndroidNotificationPriority.HIGH,
                data: notificationData,
              },
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                seconds: secondsUntilNotification,
              },
            });
            
            notificationIds.push(id);
          } catch (error) {
            console.error('Error scheduling notification:', error);
          }
        }
      }
    }

    await this.saveNotificationIds(treatmentId, notificationIds);
    return notificationIds;
  }

  async cancelTreatmentReminders(treatmentId: string): Promise<void> {
    try {
      const notificationIds = await this.getNotificationIds(treatmentId);
      
      if (notificationIds && notificationIds.length > 0) {
        for (const id of notificationIds) {
          try {
            await Notifications.cancelScheduledNotificationAsync(id);
          } catch (error) {
            console.error('Error canceling notification:', error);
          }
        }
        
        await this.removeNotificationIds(treatmentId);
      }
    } catch (error) {
      console.error('Error in cancelTreatmentReminders:', error);
    }
  }

  async getAllScheduledReminders() {
    return await Notifications.getAllScheduledNotificationsAsync();
  }

  async sendTestNotification(clientName: string) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Test de rappel',
        body: `Notification test pour ${clientName}`,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 2,
      },
    });
  }

  async clearAllStoredIds(): Promise<void> {
    try {
      await AsyncStorage.removeItem(NOTIFICATION_IDS_KEY);
    } catch (error) {
      console.error('Error clearing stored IDs:', error);
    }
  }
}

export const treatmentRemindersService = new TreatmentRemindersService();