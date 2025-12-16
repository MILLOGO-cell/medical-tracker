import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../hooks/useApp';
import { useNotificationHistory, NotificationHistory } from '../hooks/useNotificationHistory';
import { Card, AppText, Modal, Button } from '../components';
import { Ionicons } from '@expo/vector-icons';

interface TreatmentNotificationData {
  treatmentId?: string;
  clientName?: string;
  time?: string;
  startDate?: string;
  endDate?: string;
  durationDays?: number;
  notes?: string;
}

const NotificationsScreen = () => {
  const insets = useSafeAreaInsets();
  const { colors, spacing, t } = useApp();
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    markAllAsRead, 
    deleteNotification,
    clearAll,
    refreshNotifications
  } = useNotificationHistory();

  const [selectedNotification, setSelectedNotification] = useState<NotificationHistory | null>(null);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshNotifications();
    setRefreshing(false);
  };

  const handleNotificationPress = (notif: NotificationHistory) => {
    if (!notif.read) {
      markAsRead(notif.id);
    }
    setSelectedNotification(notif);
    setDetailsVisible(true);
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Supprimer la notification',
      'Êtes-vous sûr de vouloir supprimer cette notification ?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => deleteNotification(id)
        }
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      'Tout supprimer',
      'Êtes-vous sûr de vouloir supprimer toutes les notifications ?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: clearAll
        }
      ]
    );
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return 'À l\'instant';
    if (minutes < 60) return `Il y a ${minutes} min`;
    if (hours < 24) return `Il y a ${hours}h`;
    if (days < 7) return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
    return date.toLocaleDateString('fr-FR');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getTreatmentData = (data: any): TreatmentNotificationData | null => {
    if (!data) return null;
    return data as TreatmentNotificationData;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border, paddingTop: insets.top + 16 }]}>
        <View style={{ flex: 1 }}>
          <AppText variant="h1">{t('more.notifications')}</AppText>
          <AppText variant="caption" color={colors.textSecondary}>
            {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
          </AppText>
        </View>
        
        {notifications.length > 0 && (
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {unreadCount > 0 && (
              <TouchableOpacity onPress={markAllAsRead}>
                <Ionicons name="checkmark-done" size={24} color={colors.primary} />
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={handleClearAll}>
              <Ionicons name="trash-outline" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {notifications.length === 0 ? (
          <Card style={{ padding: spacing.xl, alignItems: 'center' }}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.primary + '15' }]}>
              <Ionicons name="notifications-off-outline" size={48} color={colors.primary} />
            </View>
            <AppText variant="h2" style={{ marginTop: spacing.md, textAlign: 'center' }}>
              Aucune notification
            </AppText>
            <AppText variant="body" color={colors.textSecondary} style={{ marginTop: spacing.sm, textAlign: 'center' }}>
              Vous recevrez ici vos rappels de traitement et autres notifications
            </AppText>
          </Card>
        ) : (
          notifications.map((notif) => (
            <TouchableOpacity
              key={notif.id}
              onPress={() => handleNotificationPress(notif)}
              activeOpacity={0.7}
            >
              <Card style={{ marginBottom: spacing.sm }}>
                <View style={styles.notifRow}>
                  <View 
                    style={[
                      styles.iconContainer, 
                      { backgroundColor: notif.read ? colors.border : colors.primary + '20' }
                    ]}
                  >
                    <Ionicons 
                      name="notifications" 
                      size={20} 
                      color={notif.read ? colors.textSecondary : colors.primary} 
                    />
                  </View>
                  
                  <View style={{ flex: 1, marginLeft: spacing.md }}>
                    <AppText variant="h2" style={{ marginBottom: 4 }}>
                      {notif.title}
                    </AppText>
                    <AppText variant="body" color={colors.textSecondary} numberOfLines={2}>
                      {notif.body}
                    </AppText>
                    <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: 4 }}>
                      {formatTime(notif.timestamp)}
                    </AppText>
                  </View>

                  <View style={{ alignItems: 'flex-end', justifyContent: 'space-between' }}>
                    {!notif.read && (
                      <View style={[styles.badge, { backgroundColor: colors.primary }]} />
                    )}
                    <TouchableOpacity 
                      onPress={() => handleDelete(notif.id)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Ionicons name="trash-outline" size={20} color={colors.textSecondary} />
                    </TouchableOpacity>
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <Modal
        visible={detailsVisible}
        onClose={() => {
          setDetailsVisible(false);
          setSelectedNotification(null);
        }}
        title="Détails de la notification"
      >
        {selectedNotification && (
          <>
            <Card style={{ marginBottom: spacing.md, backgroundColor: colors.primary + '10' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm }}>
                <Ionicons name="notifications" size={24} color={colors.primary} />
                <AppText variant="h2" style={{ marginLeft: spacing.sm, color: colors.primary }}>
                  {selectedNotification.title}
                </AppText>
              </View>
              <AppText variant="body" style={{ lineHeight: 22 }}>
                {selectedNotification.body}
              </AppText>
            </Card>

            {(() => {
              const treatmentData = getTreatmentData(selectedNotification.data);
              
              if (treatmentData && treatmentData.clientName) {
                return (
                  <>
                    <Card style={{ marginBottom: spacing.md, padding: spacing.md, backgroundColor: colors.card }}>
                      <AppText  style={{ marginBottom: spacing.sm, color: colors.text }}>
                        Informations du traitement
                      </AppText>

                      <View style={styles.detailRow}>
                        <Ionicons name="person" size={20} color={colors.primary} />
                        <View style={{ marginLeft: spacing.sm, flex: 1 }}>
                          <AppText variant="caption" color={colors.textSecondary}>
                            Patient
                          </AppText>
                          <AppText variant="body" style={{ fontWeight: '500' }}>
                            {treatmentData.clientName}
                          </AppText>
                        </View>
                      </View>

                      {treatmentData.time && (
                        <View style={styles.detailRow}>
                          <Ionicons name="time" size={20} color={colors.primary} />
                          <View style={{ marginLeft: spacing.sm, flex: 1 }}>
                            <AppText variant="caption" color={colors.textSecondary}>
                              Heure de prise
                            </AppText>
                            <AppText variant="body" style={{ fontWeight: '500' }}>
                              {treatmentData.time}
                            </AppText>
                          </View>
                        </View>
                      )}

                      {treatmentData.startDate && (
                        <View style={styles.detailRow}>
                          <Ionicons name="calendar" size={20} color={colors.primary} />
                          <View style={{ marginLeft: spacing.sm, flex: 1 }}>
                            <AppText variant="caption" color={colors.textSecondary}>
                              Date de début
                            </AppText>
                            <AppText variant="body" style={{ fontWeight: '500' }}>
                              {formatDate(treatmentData.startDate)}
                            </AppText>
                          </View>
                        </View>
                      )}

                      {treatmentData.endDate && (
                        <View style={styles.detailRow}>
                          <Ionicons name="calendar-outline" size={20} color={colors.primary} />
                          <View style={{ marginLeft: spacing.sm, flex: 1 }}>
                            <AppText variant="caption" color={colors.textSecondary}>
                              Date de fin
                            </AppText>
                            <AppText variant="body" style={{ fontWeight: '500' }}>
                              {formatDate(treatmentData.endDate)}
                            </AppText>
                          </View>
                        </View>
                      )}

                      {treatmentData.durationDays && (
                        <View style={styles.detailRow}>
                          <Ionicons name="hourglass" size={20} color={colors.primary} />
                          <View style={{ marginLeft: spacing.sm, flex: 1 }}>
                            <AppText variant="caption" color={colors.textSecondary}>
                              Durée du traitement
                            </AppText>
                            <AppText variant="body" style={{ fontWeight: '500' }}>
                              {treatmentData.durationDays} jour{treatmentData.durationDays > 1 ? 's' : ''}
                            </AppText>
                          </View>
                        </View>
                      )}

                      {treatmentData.notes && (
                        <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
                          <Ionicons name="document-text" size={20} color={colors.primary} />
                          <View style={{ marginLeft: spacing.sm, flex: 1 }}>
                            <AppText variant="caption" color={colors.textSecondary}>
                              Notes
                            </AppText>
                            <AppText variant="body" style={{ fontWeight: '400', marginTop: 4 }}>
                              {treatmentData.notes}
                            </AppText>
                          </View>
                        </View>
                      )}
                    </Card>
                  </>
                );
              }
              
              return null;
            })()}

            <View style={styles.detailRow}>
              <Ionicons name="time-outline" size={20} color={colors.textSecondary} />
              <View style={{ marginLeft: spacing.sm }}>
                <AppText variant="caption" color={colors.textSecondary}>
                  Reçu le
                </AppText>
                <AppText variant="body">
                  {new Date(selectedNotification.timestamp).toLocaleString('fr-FR')}
                </AppText>
              </View>
            </View>

            <Button
              title={t('common.close')}
              onPress={() => setDetailsVisible(false)}
              variant="secondary"
              fullWidth
              style={{ marginTop: spacing.md }}
            />
          </>
        )}
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1
  },
  notifRow: {
    flexDirection: 'row',
    alignItems: 'flex-start'
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center'
  },
  badge: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginBottom: 20
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center'
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#00000010'
  }
});

export default NotificationsScreen;