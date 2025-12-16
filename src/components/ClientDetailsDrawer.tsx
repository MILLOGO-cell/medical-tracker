import React, { useState } from 'react';
import { Modal, View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useApp } from '../hooks/useApp';
import { useClients, Client } from '../hooks/useClients';
import { Ionicons } from '@expo/vector-icons';
import AppText from './AppText';
import Input from './Input';
import Button from './Button';
import Card from './Card';

interface ClientDetailsDrawerProps {
  visible: boolean;
  client: Client | null;
  onClose: () => void;
}

const ClientDetailsDrawer = ({ visible, client, onClose }: ClientDetailsDrawerProps) => {
  const { colors, spacing, t } = useApp();
  const { updateClient, deleteClient } = useClients();
  
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  React.useEffect(() => {
    if (client) {
      setFirstName(client.first_name);
      setLastName(client.last_name);
      setPhone(client.phone || '');
      setEmail(client.email || '');
      setDateOfBirth(client.date_of_birth || '');
      setGender(client.gender || '');
      setAddress(client.address || '');
      setNotes(client.notes || '');
    }
  }, [client]);

  const handleUpdate = async () => {
    if (!client || !firstName.trim() || !lastName.trim()) {
      Alert.alert(t('common.error'), t('clients.required'));
      return;
    }

    setSaving(true);
    const { error } = await updateClient(client.id, {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      phone: phone.trim() || null,
      email: email.trim() || null,
      date_of_birth: dateOfBirth || null,
      gender: gender || null,
      address: address.trim() || null,
      notes: notes.trim() || null
    });

    setSaving(false);

    if (!error) {
      setIsEditing(false);
    }
  };

  const handleDelete = () => {
    if (!client) return;

    Alert.alert(
      t('clients.deleteClient'),
      t('clients.deleteConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            await deleteClient(client.id);
            onClose();
          }
        }
      ]
    );
  };

  if (!client) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.drawer, { backgroundColor: colors.card }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <AppText variant="h2">
                {isEditing ? t('clients.editClient') : t('clients.clientDetails')}
              </AppText>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <ScrollView 
            style={styles.content}
            contentContainerStyle={{ padding: spacing.md }}
            showsVerticalScrollIndicator={false}
          >
            {!isEditing ? (
              // View Mode
              <>
                <View style={[styles.avatarContainer, { backgroundColor: colors.primary }]}>
                  <AppText style={{ color: '#FFFFFF', fontSize: 48, fontWeight: 'bold' }}>
                    {client.first_name[0]}{client.last_name[0]}
                  </AppText>
                </View>

                <Card style={{ marginBottom: spacing.md }}>
                  <InfoRow
                    icon="person"
                    label={t('clients.firstName')}
                    value={client.first_name}
                    colors={colors}
                  />
                  <InfoRow
                    icon="person"
                    label={t('clients.lastName')}
                    value={client.last_name}
                    colors={colors}
                  />
                  {client.phone && (
                    <InfoRow
                      icon="call"
                      label={t('clients.phone')}
                      value={client.phone}
                      colors={colors}
                    />
                  )}
                  {client.email && (
                    <InfoRow
                      icon="mail"
                      label={t('clients.email')}
                      value={client.email}
                      colors={colors}
                    />
                  )}
                  {client.date_of_birth && (
                    <InfoRow
                      icon="calendar"
                      label={t('clients.dateOfBirth')}
                      value={new Date(client.date_of_birth).toLocaleDateString('fr-FR')}
                      colors={colors}
                    />
                  )}
                  {client.gender && (
                    <InfoRow
                      icon="body"
                      label={t('clients.gender')}
                      value={client.gender}
                      colors={colors}
                    />
                  )}
                  {client.address && (
                    <InfoRow
                      icon="location"
                      label={t('clients.address')}
                      value={client.address}
                      colors={colors}
                    />
                  )}
                  {client.notes && (
                    <InfoRow
                      icon="document-text"
                      label={t('clients.notes')}
                      value={client.notes}
                      colors={colors}
                    />
                  )}
                  <InfoRow
                    icon="time"
                    label={t('clients.registeredOn')}
                    value={new Date(client.created_at).toLocaleDateString('fr-FR')}
                    colors={colors}
                  />
                </Card>

                <View style={styles.actions}>
                  <Button
                    title={t('common.edit')}
                    onPress={() => setIsEditing(true)}
                    icon={<Ionicons name="create" size={20} color="#FFFFFF" />}
                    style={{ flex: 1, marginRight: spacing.xs }}
                  />
                  <Button
                    title={t('common.delete')}
                    onPress={handleDelete}
                    variant="danger"
                    icon={<Ionicons name="trash" size={20} color="#FFFFFF" />}
                    style={{ flex: 1, marginLeft: spacing.xs }}
                  />
                </View>
              </>
            ) : (
              // Edit Mode
              <>
                <Input
                  label={`${t('clients.firstName')} *`}
                  value={firstName}
                  onChangeText={setFirstName}
                  placeholder={t('clients.placeholders.firstName')}
                />
                <Input
                  label={`${t('clients.lastName')} *`}
                  value={lastName}
                  onChangeText={setLastName}
                  placeholder={t('clients.placeholders.lastName')}
                />
                <Input
                  label={t('clients.phone')}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder={t('clients.placeholders.phone')}
                  keyboardType="phone-pad"
                />
                <Input
                  label={t('clients.email')}
                  value={email}
                  onChangeText={setEmail}
                  placeholder={t('clients.placeholders.email')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <Input
                  label={t('clients.dateOfBirth')}
                  value={dateOfBirth}
                  onChangeText={setDateOfBirth}
                  placeholder={t('clients.placeholders.dateOfBirth')}
                />
                <Input
                  label={t('clients.gender')}
                  value={gender}
                  onChangeText={setGender}
                  placeholder={t('clients.placeholders.gender')}
                />
                <Input
                  label={t('clients.address')}
                  value={address}
                  onChangeText={setAddress}
                  placeholder={t('clients.placeholders.address')}
                  multiline
                />
                <Input
                  label={t('clients.notes')}
                  value={notes}
                  onChangeText={setNotes}
                  placeholder={t('clients.placeholders.notes')}
                  multiline
                />

                <View style={styles.actions}>
                  <Button
                    title={t('common.cancel')}
                    onPress={() => setIsEditing(false)}
                    variant="secondary"
                    style={{ flex: 1, marginRight: spacing.xs }}
                  />
                  <Button
                    title={t('common.save')}
                    onPress={handleUpdate}
                    loading={saving}
                    style={{ flex: 1, marginLeft: spacing.xs }}
                  />
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const InfoRow = ({ icon, label, value, colors }: any) => (
  <View style={styles.infoRow}>
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
      <Ionicons name={icon as any} size={16} color={colors.primary} />
      <AppText variant="caption" color={colors.textSecondary} style={{ marginLeft: 8 }}>
        {label}
      </AppText>
    </View>
    <AppText variant="body" style={{ marginLeft: 24 }}>
      {value}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end'
  },
  drawer: {
    height: '90%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1
  },
  closeButton: {
    padding: 4
  },
  content: {
    flex: 1
  },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginVertical: 20
  },
  infoRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#00000005'
  },
  actions: {
    flexDirection: 'row',
    marginTop: 16,
    marginBottom: 40
  }
});

export default ClientDetailsDrawer;