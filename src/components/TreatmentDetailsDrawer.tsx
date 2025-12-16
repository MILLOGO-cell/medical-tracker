import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useApp } from '../hooks/useApp';
import { useTreatments, TreatmentWithClient } from '../hooks/useTreatments';
import Modal from './Modal';
import AppText from './AppText';
import Input from './Input';
import Button from './Button';
import Card from './Card';
import { Ionicons } from '@expo/vector-icons';

interface TreatmentDetailsDrawerProps {
  visible: boolean;
  treatment: TreatmentWithClient | null;
  onClose: () => void;
}

const TreatmentDetailsDrawer: React.FC<TreatmentDetailsDrawerProps> = ({
  visible,
  treatment,
  onClose
}) => {
  const { colors, spacing } = useApp();
  const { updateTreatment, deleteTreatment, completeTreatment, cancelTreatment } = useTreatments();

  const [mode, setMode] = useState<'view' | 'edit'>('view');
  const [saving, setSaving] = useState(false);

  const [startDate, setStartDate] = useState(new Date());
  const [durationDays, setDurationDays] = useState('');
  const [dosageTimes, setDosageTimes] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [tempTime, setTempTime] = useState(new Date());

  useEffect(() => {
    if (treatment) {
      setStartDate(new Date(treatment.start_date));
      setDurationDays(String(treatment.duration_days));
      setDosageTimes(treatment.dosage_times || []);
      setNotes(treatment.notes || '');
      setMode('view');
    }
  }, [treatment]);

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
      case 'active': return 'Actif';
      case 'completed': return 'Terminé';
      case 'cancelled': return 'Annulé';
      default: return status;
    }
  };

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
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

  const handleSave = async () => {
    if (!treatment) return;

    const duration = parseInt(durationDays);
    if (isNaN(duration) || duration <= 0) {
      Alert.alert('Erreur', 'La durée doit être un nombre positif');
      return;
    }

    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + duration);

    setSaving(true);
    const { error } = await updateTreatment(treatment.id, {
      start_date: start.toISOString().split('T')[0],
      end_date: end.toISOString().split('T')[0],
      duration_days: duration,
      dosage_times: dosageTimes,
      notes: notes.trim() || null
    });

    setSaving(false);

    if (!error) {
      setMode('view');
    }
  };

  const handleComplete = () => {
    if (!treatment) return;

    Alert.alert(
      'Terminer le traitement',
      'Êtes-vous sûr de vouloir marquer ce traitement comme terminé ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Terminer',
          style: 'default',
          onPress: async () => {
            await completeTreatment(treatment.id);
            onClose();
          }
        }
      ]
    );
  };

  const handleCancel = () => {
    if (!treatment) return;

    Alert.alert(
      'Annuler le traitement',
      'Êtes-vous sûr de vouloir annuler ce traitement ?',
      [
        { text: 'Non', style: 'cancel' },
        {
          text: 'Oui, annuler',
          style: 'destructive',
          onPress: async () => {
            await cancelTreatment(treatment.id);
            onClose();
          }
        }
      ]
    );
  };

  const handleDelete = () => {
    if (!treatment) return;

    Alert.alert(
      'Supprimer le traitement',
      'Cette action est irréversible. Voulez-vous vraiment supprimer ce traitement ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteTreatment(treatment.id);
            onClose();
          }
        }
      ]
    );
  };

  if (!treatment) return null;

  const statusColor = getStatusColor(treatment.status);

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title={mode === 'view' ? 'Détails du traitement' : 'Modifier le traitement'}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        {mode === 'view' ? (
          <>
            {/* En-tête avec statut */}
            <Card style={[styles.headerCard, { backgroundColor: statusColor + '15', borderWidth: 1, borderColor: statusColor + '30' }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <AppText variant="h2" style={{ marginBottom: 8, color: colors.text }}>
                    {treatment.client.first_name} {treatment.client.last_name}
                  </AppText>
                  <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                    <AppText style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '600' }}>
                      {getStatusLabel(treatment.status)}
                    </AppText>
                  </View>
                </View>
              </View>
            </Card>

            {/* Informations principales */}
            <Card style={[styles.infoCard, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }]}>
              <InfoRow 
                icon="calendar" 
                label="Date de début" 
                value={new Date(treatment.start_date).toLocaleDateString('fr-FR', { 
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })} 
              />
              <InfoRow 
                icon="calendar-outline" 
                label="Date de fin" 
                value={new Date(treatment.end_date).toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })} 
              />
              <InfoRow 
                icon="time" 
                label="Durée" 
                value={`${treatment.duration_days} jours`} 
              />
              
              {treatment.status === 'active' && (
                <InfoRow 
                  icon="hourglass" 
                  label="Jours restants" 
                  value={`${getDaysRemaining(treatment.end_date)} jour${getDaysRemaining(treatment.end_date) > 1 ? 's' : ''}`}
                  valueColor={getDaysRemaining(treatment.end_date) <= 3 ? '#FF3B30' : colors.text}
                />
              )}
            </Card>

            {/* Horaires de prise */}
            {dosageTimes.length > 0 && (
              <View style={styles.section}>
                <AppText variant="h2" style={{ marginBottom: spacing.sm, color: colors.text }}>
                  Horaires de prise ({dosageTimes.length}x/jour)
                </AppText>
                <View style={styles.timesContainer}>
                  {dosageTimes.map((time, index) => (
                    <View 
                      key={index} 
                      style={[
                        styles.timeChipView, 
                        { 
                          backgroundColor: colors.primary + '20',
                          borderWidth: 1,
                          borderColor: colors.primary + '40'
                        }
                      ]}
                    >
                      <Ionicons name="time" size={16} color={colors.primary} />
                      <AppText style={{ marginLeft: 6, color: colors.primary, fontWeight: '600' }}>
                        {time}
                      </AppText>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Notes */}
            {notes && (
              <View style={styles.section}>
                <AppText variant="h2" style={{ marginBottom: spacing.sm, color: colors.text }}>
                  Notes
                </AppText>
                <Card style={[styles.notesCard, { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border }]}>
                  <AppText variant="body" style={{ lineHeight: 22, color: colors.text }}>
                    {notes}
                  </AppText>
                </Card>
              </View>
            )}

            {/* Actions */}
            <View style={styles.actions}>
              {treatment.status === 'active' && (
                <>
                  <Button
                    title="Marquer comme terminé"
                    onPress={handleComplete}
                    icon={<Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />}
                    style={[styles.actionButton, { backgroundColor: '#007AFF' }]}
                    fullWidth
                  />
                  <Button
                    title="Annuler le traitement"
                    onPress={handleCancel}
                    variant="secondary"
                    icon={<Ionicons name="close-circle" size={20} color={colors.text} />}
                    fullWidth
                    style={styles.actionButton}
                  />
                </>
              )}
              <Button
                title="Modifier"
                onPress={() => setMode('edit')}
                variant="secondary"
                icon={<Ionicons name="create" size={20} color={colors.primary} />}
                fullWidth
                style={styles.actionButton}
              />
              <Button
                title="Supprimer"
                onPress={handleDelete}
                variant="danger"
                icon={<Ionicons name="trash" size={20} color="#FFFFFF" />}
                fullWidth
              />
            </View>
          </>
        ) : (
          <>
            {/* Mode édition */}
            <AppText variant="body" style={{ marginBottom: 8, color: colors.text }}>
              Date de début *
            </AppText>
            <TouchableOpacity
              style={[styles.dateButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => setShowDatePicker(true)}
            >
              <Ionicons name="calendar" size={20} color={colors.primary} />
              <AppText style={{ marginLeft: 12, flex: 1, color: colors.text }}>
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
              />
            )}

            <Input
              label="Durée (en jours) *"
              value={durationDays}
              onChangeText={setDurationDays}
              placeholder="7"
              keyboardType="numeric"
            />

            <AppText variant="body" style={{ marginBottom: 8, marginTop: spacing.sm, color: colors.text }}>
              Horaires de prise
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
                  <View 
                    key={index} 
                    style={[
                      styles.timeChip, 
                      { 
                        backgroundColor: colors.primary + '20',
                        borderWidth: 1,
                        borderColor: colors.primary + '40'
                      }
                    ]}
                  >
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

            <View style={{ flexDirection: 'row', gap: 12, marginTop: spacing.md }}>
              <Button
                title="Annuler"
                onPress={() => {
                  setMode('view');
                  if (treatment) {
                    setStartDate(new Date(treatment.start_date));
                    setDurationDays(String(treatment.duration_days));
                    setDosageTimes(treatment.dosage_times || []);
                    setNotes(treatment.notes || '');
                  }
                }}
                variant="secondary"
                style={{ flex: 1 }}
              />
              <Button
                title="Enregistrer"
                onPress={handleSave}
                loading={saving}
                style={{ flex: 1 }}
              />
            </View>
          </>
        )}
      </ScrollView>
    </Modal>
  );
};

const InfoRow: React.FC<{ icon: string; label: string; value: string; valueColor?: string }> = ({ 
  icon, 
  label, 
  value,
  valueColor 
}) => {
  const { colors } = useApp();

  return (
    <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
      <View style={styles.iconWrapper}>
        <Ionicons name={icon as any} size={20} color={colors.textSecondary} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="caption" color={colors.textSecondary} style={{ marginBottom: 4 }}>
          {label}
        </AppText>
        <AppText variant="body" style={{ fontWeight: '500', color: valueColor || colors.text }}>
          {value}
        </AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerCard: {
    marginBottom: 16
  },
  infoCard: {
    marginBottom: 16,
    paddingVertical: 8
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1
  },
  iconWrapper: {
    width: 40,
    justifyContent: 'center'
  },
  section: {
    marginBottom: 16
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start'
  },
  timesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  timeChipView: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20
  },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20
  },
  notesCard: {
    padding: 16
  },
  actions: {
    marginTop: 8
  },
  actionButton: {
    marginBottom: 12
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
    borderStyle: 'dashed',
    marginBottom: 12
  }
});

export default TreatmentDetailsDrawer;