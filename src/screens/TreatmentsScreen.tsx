import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Alert, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useApp } from '../hooks/useApp';
import { useTreatments, TreatmentWithClient } from '../hooks/useTreatments';
import { useClients } from '../hooks/useClients';
import { Card, AppText, Modal, Input, Button, TreatmentDetailsDrawer } from '../components';
import { Ionicons } from '@expo/vector-icons';

const TreatmentsScreen = () => {
  const insets = useSafeAreaInsets();
  const { colors, spacing, t } = useApp();
  const { 
    treatments, 
    loading, 
    getActiveTreatments, 
    getCompletedTreatments,
    refreshTreatments,
    createTreatment
  } = useTreatments();
  const { clients } = useClients();
  
  const [selectedTab, setSelectedTab] = useState<'active' | 'completed'>('active');
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [clientId, setClientId] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [durationDays, setDurationDays] = useState('7');
  const [dosageTimes, setDosageTimes] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [tempTime, setTempTime] = useState(new Date());

  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedTreatment, setSelectedTreatment] = useState<TreatmentWithClient | null>(null);

  const displayedTreatments = selectedTab === 'active' 
    ? getActiveTreatments() 
    : getCompletedTreatments();

  const filteredClients = clients.filter(client => {
    const query = searchQuery.toLowerCase();
    const fullName = `${client.first_name} ${client.last_name}`.toLowerCase();
    const phone = client.phone?.toLowerCase() || '';
    return fullName.includes(query) || phone.includes(query);
  });

  const selectedClient = clients.find(c => c.id === clientId);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#34C759';
      case 'completed': return '#007AFF';
      case 'cancelled': return '#FF3B30';
      default: return '#8E8E93';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return t('treatments.active');
      case 'completed': return t('treatments.completed');
      case 'cancelled': return t('treatments.cancelled');
      default: return status;
    }
  };

  const calculateProgress = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();
    
    const total = end.getTime() - start.getTime();
    const elapsed = now.getTime() - start.getTime();
    
    return Math.min(Math.max((elapsed / total) * 100, 0), 100);
  };

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const resetForm = () => {
    setClientId('');
    setStartDate(new Date());
    setDurationDays('7');
    setDosageTimes([]);
    setNotes('');
    setSearchQuery('');
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setStartDate(selectedDate);
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      const hours = selectedTime.getHours().toString().padStart(2, '0');
      const minutes = selectedTime.getMinutes().toString().padStart(2, '0');
      const timeString = `${hours}:${minutes}`;
      
      if (!dosageTimes.includes(timeString)) {
        setDosageTimes([...dosageTimes, timeString].sort());
      }
    }
  };

  const removeDosageTime = (time: string) => {
    setDosageTimes(dosageTimes.filter(t => t !== time));
  };

  const handleCreateTreatment = async () => {
    if (!clientId || !durationDays) {
      Alert.alert(t('common.error'), 'Client et durée sont requis');
      return;
    }

    const duration = parseInt(durationDays);
    if (isNaN(duration) || duration <= 0) {
      Alert.alert(t('common.error'), 'La durée doit être un nombre positif');
      return;
    }

    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + duration);

    setSaving(true);
    const { error } = await createTreatment({
      client_id: clientId,
      disease_id: null,
      remedy_id: null,
      start_date: start.toISOString().split('T')[0],
      end_date: end.toISOString().split('T')[0],
      duration_days: duration,
      dosage_times: dosageTimes,
      status: 'active',
      notes: notes.trim() || null
    });

    setSaving(false);

    if (!error) {
      setModalVisible(false);
      resetForm();
    }
  };

  const handleTreatmentPress = (treatment: TreatmentWithClient) => {
    setSelectedTreatment(treatment);
    setDrawerVisible(true);
  };

  const handleCloseDrawer = () => {
    setDrawerVisible(false);
    setTimeout(() => setSelectedTreatment(null), 300);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border, paddingTop: insets.top + 16 }]}>
        <AppText variant="h1">{t('treatments.title')}</AppText>
        <TouchableOpacity 
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={[styles.tabs, { backgroundColor: colors.card }]}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'active' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          onPress={() => setSelectedTab('active')}
        >
          <AppText style={{ color: selectedTab === 'active' ? colors.primary : colors.textSecondary, fontWeight: selectedTab === 'active' ? '600' : '400' }}>
            {t('treatments.active')} ({getActiveTreatments().length})
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'completed' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          onPress={() => setSelectedTab('completed')}
        >
          <AppText style={{ color: selectedTab === 'completed' ? colors.primary : colors.textSecondary, fontWeight: selectedTab === 'completed' ? '600' : '400' }}>
            {t('treatments.completed')} ({getCompletedTreatments().length})
          </AppText>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}
        refreshControl={
          <RefreshControl 
            refreshing={loading} 
            onRefresh={refreshTreatments} 
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {displayedTreatments.length === 0 ? (
          <Card style={{ padding: spacing.xl, alignItems: 'center' }}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.primary + '15' }]}>
              <Ionicons name="medical-outline" size={48} color={colors.primary} />
            </View>
            <AppText variant="h2" style={{ marginTop: spacing.md, textAlign: 'center' }}>
              {selectedTab === 'active' ? t('treatments.noActiveTreatments') : t('treatments.noCompletedTreatments')}
            </AppText>
            <AppText variant="body" color={colors.textSecondary} style={{ marginTop: spacing.sm, textAlign: 'center' }}>
              {selectedTab === 'active' 
                ? t('treatments.createNewTreatment')
                : t('treatments.completedWillAppear')}
            </AppText>
            {selectedTab === 'active' && (
              <TouchableOpacity
                style={[styles.emptyActionButton, { backgroundColor: colors.primary, marginTop: spacing.lg }]}
                onPress={() => setModalVisible(true)}
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
                <AppText style={{ color: '#FFFFFF', marginLeft: 8, fontWeight: '600' }}>
                  {t('treatments.newTreatment')}
                </AppText>
              </TouchableOpacity>
            )}
          </Card>
        ) : (
          displayedTreatments.map((treatment) => (
            <TouchableOpacity
              key={treatment.id}
              onPress={() => handleTreatmentPress(treatment)}
              activeOpacity={0.7}
            >
              <Card style={{ marginBottom: spacing.sm }}>
                <View style={styles.treatmentHeader}>
                  <View style={{ flex: 1 }}>
                    <AppText variant="h2">
                      {treatment.client.first_name} {treatment.client.last_name}
                    </AppText>
                    {treatment.notes && (
                      <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 4 }} numberOfLines={2}>
                        {treatment.notes}
                      </AppText>
                    )}
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(treatment.status) }]}>
                    <AppText style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '600' }}>
                      {getStatusLabel(treatment.status)}
                    </AppText>
                  </View>
                </View>

                <View style={styles.treatmentInfo}>
                  <View style={styles.infoItem}>
                    <Ionicons name="calendar" size={16} color={colors.textSecondary} />
                    <AppText variant="caption" color={colors.textSecondary} style={{ marginLeft: 4 }}>
                      {new Date(treatment.start_date).toLocaleDateString('fr-FR')}
                    </AppText>
                  </View>
                  <View style={styles.infoItem}>
                    <Ionicons name="time" size={16} color={colors.textSecondary} />
                    <AppText variant="caption" color={colors.textSecondary} style={{ marginLeft: 4 }}>
                      {treatment.duration_days} jours
                    </AppText>
                  </View>
                  {treatment.dosage_times && treatment.dosage_times.length > 0 && (
                    <View style={styles.infoItem}>
                      <Ionicons name="notifications" size={16} color={colors.textSecondary} />
                      <AppText variant="caption" color={colors.textSecondary} style={{ marginLeft: 4 }}>
                        {treatment.dosage_times.length}x/jour
                      </AppText>
                    </View>
                  )}
                </View>

                {treatment.status === 'active' && (
                  <View style={styles.progressContainer}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <AppText variant="caption" color={colors.textSecondary}>
                        Progression
                      </AppText>
                      <AppText 
                        variant="caption" 
                        style={{ 
                          color: getDaysRemaining(treatment.end_date) <= 3 ? '#FF3B30' : colors.textSecondary,
                          fontWeight: '600'
                        }}
                      >
                        {getDaysRemaining(treatment.end_date) > 0 
                          ? `${getDaysRemaining(treatment.end_date)} ${t('treatments.daysRemaining')}`
                          : t('treatments.treatmentCompleted')}
                      </AppText>
                    </View>
                    <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                      <View 
                        style={[
                          styles.progressFill, 
                          { 
                            backgroundColor: colors.primary,
                            width: `${calculateProgress(treatment.start_date, treatment.end_date)}%`
                          }
                        ]} 
                      />
                    </View>
                  </View>
                )}

                <View style={styles.detailsButton}>
                  <AppText style={{ color: colors.primary, fontWeight: '600' }}>{t('treatments.viewDetails')}</AppText>
                  <Ionicons name="chevron-forward" size={20} color={colors.primary} />
                </View>
              </Card>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          resetForm();
        }}
        title={t('treatments.newTreatment')}
      >
        {clients.length === 0 ? (
          <Card style={{ padding: spacing.xl, alignItems: 'center', backgroundColor: '#FF950020' }}>
            <Ionicons name="warning" size={32} color="#FF9500" />
            <AppText variant="h2" style={{ marginTop: spacing.sm, textAlign: 'center', color: '#FF9500' }}>
              {t('treatments.noClientsAvailable')}
            </AppText>
            <AppText variant="body" color={colors.textSecondary} style={{ marginTop: spacing.sm, textAlign: 'center' }}>
              {t('treatments.mustCreateClient')}
            </AppText>
          </Card>
        ) : (
          <>
            <AppText variant="h2" style={{ marginBottom: spacing.sm }}>
              {t('treatments.selectClient')} *
            </AppText>

            {selectedClient ? (
              <Card style={{ marginBottom: spacing.md, padding: spacing.md, backgroundColor: colors.primary + '10', borderWidth: 1, borderColor: colors.primary }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flex: 1 }}>
                    <AppText   style={{ color: colors.primary }}>
                      {selectedClient.first_name} {selectedClient.last_name}
                    </AppText>
                    {selectedClient.phone && (
                      <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: 2 }}>
                        {selectedClient.phone}
                      </AppText>
                    )}
                  </View>
                  <TouchableOpacity 
                    onPress={() => setClientId('')}
                    style={{ padding: 8 }}
                  >
                    <Ionicons name="close-circle" size={24} color={colors.primary} />
                  </TouchableOpacity>
                </View>
              </Card>
            ) : (
              <>
                <Input
                  placeholder={t('common.search')}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  leftIcon={<Ionicons name="search" size={20} color={colors.textSecondary} />}
                  style={{ marginBottom: spacing.sm }}
                />
                
                <ScrollView style={{ maxHeight: 250, marginBottom: spacing.md }}>
                  {filteredClients.length === 0 ? (
                    <AppText variant="body" color={colors.textSecondary} style={{ textAlign: 'center', padding: spacing.lg }}>
                      Aucun client trouvé
                    </AppText>
                  ) : (
                    filteredClients.map((client) => (
                      <TouchableOpacity
                        key={client.id}
                        style={[
                          styles.clientOption,
                          { 
                            backgroundColor: colors.card,
                            borderColor: colors.border,
                            marginBottom: spacing.xs
                          }
                        ]}
                        onPress={() => {
                          setClientId(client.id);
                          setSearchQuery('');
                        }}
                      >
                        <View style={{ flex: 1 }}>
                          <AppText style={{ fontWeight: '500' }}>
                            {client.first_name} {client.last_name}
                          </AppText>
                          {client.phone && (
                            <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: 2 }}>
                              {client.phone}
                            </AppText>
                          )}
                        </View>
                        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                      </TouchableOpacity>
                    ))
                  )}
                </ScrollView>
              </>
            )}

            <AppText variant="body" style={{ marginBottom: 8 }}>
              {t('treatments.startDate')} *
            </AppText>
            <TouchableOpacity
              style={[styles.dateButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => setShowDatePicker(true)}
            >
              <Ionicons name="calendar" size={20} color={colors.primary} />
              <AppText style={{ marginLeft: 12, flex: 1 }}>
                {startDate.toLocaleDateString('fr-FR', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </AppText>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={startDate}
                mode="date"
                display="default"
                onChange={handleDateChange}
                minimumDate={new Date()}
              />
            )}

            <Input
              label={t('treatments.duration') + ' *'}
              value={durationDays}
              onChangeText={setDurationDays}
              placeholder="7"
              keyboardType="numeric"
            />

            <AppText variant="body" style={{ marginBottom: 8, marginTop: spacing.sm }}>
              {t('treatments.dosageTimes')}
            </AppText>
            <TouchableOpacity
              style={[styles.addTimeButton, { backgroundColor: colors.primary + '10', borderColor: colors.primary }]}
              onPress={() => setShowTimePicker(true)}
            >
              <Ionicons name="add-circle" size={20} color={colors.primary} />
              <AppText style={{ marginLeft: 8, color: colors.primary, fontWeight: '600' }}>
                Ajouter un horaire
              </AppText>
            </TouchableOpacity>

            {showTimePicker && (
              <DateTimePicker
                value={tempTime}
                mode="time"
                is24Hour={true}
                display="default"
                onChange={handleTimeChange}
              />
            )}

            {dosageTimes.length > 0 && (
              <View style={styles.timesContainer}>
                {dosageTimes.map((time, index) => (
                  <View key={index} style={[styles.timeChip, { backgroundColor: colors.primary + '20' }]}>
                    <Ionicons name="time" size={16} color={colors.primary} />
                    <AppText style={{ marginLeft: 6, color: colors.primary, fontWeight: '600' }}>{time}</AppText>
                    <TouchableOpacity onPress={() => removeDosageTime(time)} style={{ marginLeft: 8 }}>
                      <Ionicons name="close-circle" size={18} color={colors.primary} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            <Input
              label="Notes"
              value={notes}
              onChangeText={setNotes}
              placeholder="Instructions spécifiques..."
              multiline
              numberOfLines={4}
            />

            <Button
              title={t('treatments.newTreatment')}
              onPress={handleCreateTreatment}
              loading={saving}
              fullWidth
              disabled={!clientId || clients.length === 0}
              style={{ marginTop: spacing.md }}
            />
          </>
        )}
      </Modal>

      <TreatmentDetailsDrawer
        visible={drawerVisible}
        treatment={selectedTreatment}
        onClose={handleCloseDrawer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center'
  },
  treatmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12
  },
  treatmentInfo: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
    flexWrap: 'wrap'
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  progressContainer: {
    marginTop: 8,
    marginBottom: 12
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    borderRadius: 4
  },
  detailsButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#00000010'
  },
  clientOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16
  },
  addTimeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: 'dashed'
  },
  timesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    marginBottom: 16
  },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center'
  },
  emptyActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8
  }
});

export default TreatmentsScreen;