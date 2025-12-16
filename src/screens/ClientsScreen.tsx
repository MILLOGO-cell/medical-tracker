import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../hooks/useApp';
import { useClients, Client } from '../hooks/useClients';
import { Card, AppText, Modal, Input, Button, ClientDetailsDrawer } from '../components';
import { Ionicons } from '@expo/vector-icons';

const ClientsScreen = () => {
  const insets = useSafeAreaInsets();
  const { colors, spacing, t } = useApp();
  const { clients, loading, getActiveClientsCount, refreshClients, createClient } = useClients();
  
  const [modalVisible, setModalVisible] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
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

  const getNewClientsThisMonth = () => {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return clients.filter(c => new Date(c.created_at) >= firstDayOfMonth).length;
  };

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setPhone('');
    setEmail('');
    setDateOfBirth('');
    setGender('');
    setAddress('');
    setNotes('');
  };

  const handleCreateClient = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert(
        t('common.error'), 
        `${t('clients.firstName')} ${t('common.and')} ${t('clients.lastName')} sont requis`
      );
      return;
    }

    setSaving(true);
    const { error } = await createClient({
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
      setModalVisible(false);
      resetForm();
    }
  };

  const handleClientPress = (client: Client) => {
    setSelectedClient(client);
    setDrawerVisible(true);
  };

  const handleCloseDrawer = () => {
    setDrawerVisible(false);
    setTimeout(() => setSelectedClient(null), 300);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* En-tête fixe avec padding top pour la zone sécurisée */}
      <View 
        style={[
          styles.header, 
          { 
            backgroundColor: colors.card, 
            borderBottomColor: colors.border,
            paddingTop: insets.top + 16 // Ajoute la hauteur de la zone sécurisée + 16px
          }
        ]}
      >
        <AppText variant="h1">{t('clients.title')}</AppText>
        <TouchableOpacity 
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={loading} 
            onRefresh={refreshClients} 
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Statistiques rapides */}
        <View style={styles.statsRow}>
          <Card style={[styles.statCard, { backgroundColor: '#007AFF15' }]}>
            <View style={[styles.statIconContainer, { backgroundColor: '#007AFF' }]}>
              <Ionicons name="people" size={20} color="#FFFFFF" />
            </View>
            <AppText variant="h1" style={{ color: '#007AFF', marginTop: spacing.sm }}>
              {getActiveClientsCount()}
            </AppText>
            <AppText variant="caption" style={{ marginTop: 4 }}>
              {t('clients.activeClients')}
            </AppText>
          </Card>
          
          <Card style={[styles.statCard, { backgroundColor: '#34C75915' }]}>
            <View style={[styles.statIconContainer, { backgroundColor: '#34C759' }]}>
              <Ionicons name="trending-up" size={20} color="#FFFFFF" />
            </View>
            <AppText variant="h1" style={{ color: '#34C759', marginTop: spacing.sm }}>
              {getNewClientsThisMonth()}
            </AppText>
            <AppText variant="caption" style={{ marginTop: 4 }}>
              {t('clients.newThisMonth')}
            </AppText>
          </Card>
        </View>

        {/* Liste des clients */}
        <View style={styles.listHeader}>
          <AppText variant="h2">
            {t('clients.clientList')}
          </AppText>
          <View style={[styles.countBadge, { backgroundColor: colors.primary + '20' }]}>
            <AppText variant="caption" style={{ color: colors.primary, fontWeight: '600' }}>
              {clients.length}
            </AppText>
          </View>
        </View>

        {clients.length === 0 ? (
          <Card style={styles.emptyState}>
            <View style={[styles.emptyIconContainer, { backgroundColor: colors.primary + '15' }]}>
              <Ionicons name="people-outline" size={48} color={colors.primary} />
            </View>
            <AppText variant="h2" style={{ marginTop: spacing.md, textAlign: 'center' }}>
              {t('clients.noClients')}
            </AppText>
            <AppText variant="body" color={colors.textSecondary} style={{ marginTop: spacing.sm, textAlign: 'center' }}>
              {t('clients.addFirstClient')}
            </AppText>
            <TouchableOpacity
              style={[styles.emptyActionButton, { backgroundColor: colors.primary }]}
              onPress={() => setModalVisible(true)}
            >
              <Ionicons name="add" size={20} color="#FFFFFF" />
              <AppText style={{ color: '#FFFFFF', marginLeft: 8, fontWeight: '600' }}>
                {t('clients.newClient')}
              </AppText>
            </TouchableOpacity>
          </Card>
        ) : (
          clients.map((client) => (
            <TouchableOpacity
              key={client.id}
              onPress={() => handleClientPress(client)}
              activeOpacity={0.7}
            >
              <Card style={{ marginBottom: spacing.sm }}>
                <View style={styles.clientRow}>
                  <View style={[styles.clientAvatar, { backgroundColor: colors.primary }]}>
                    <AppText style={{ color: '#FFFFFF', fontSize: 20, fontWeight: 'bold' }}>
                      {client.first_name[0]}{client.last_name[0]}
                    </AppText>
                  </View>
                  
                  <View style={{ flex: 1, marginLeft: spacing.md }}>
                    <AppText variant="h2" style={{ marginBottom: 4 }}>
                      {client.first_name} {client.last_name}
                    </AppText>
                    
                    {client.phone && (
                      <View style={styles.infoRow}>
                        <Ionicons name="call" size={14} color={colors.textSecondary} />
                        <AppText variant="caption" color={colors.textSecondary} style={{ marginLeft: 6 }}>
                          {client.phone}
                        </AppText>
                      </View>
                    )}
                    
                    {client.email && (
                      <View style={styles.infoRow}>
                        <Ionicons name="mail" size={14} color={colors.textSecondary} />
                        <AppText variant="caption" color={colors.textSecondary} style={{ marginLeft: 6 }}>
                          {client.email}
                        </AppText>
                      </View>
                    )}
                    
                    <View style={styles.infoRow}>
                      <Ionicons name="calendar" size={14} color={colors.textSecondary} />
                      <AppText variant="caption" color={colors.textSecondary} style={{ marginLeft: 6 }}>
                        {t('clients.registeredOn')}: {new Date(client.created_at).toLocaleDateString('fr-FR')}
                      </AppText>
                    </View>
                  </View>

                  <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
                </View>
              </Card>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Modal de création */}
      <Modal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          resetForm();
        }}
        title={t('clients.newClient')}
      >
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
          numberOfLines={3}
        />
        <Input
          label={t('clients.notes')}
          value={notes}
          onChangeText={setNotes}
          placeholder={t('clients.placeholders.notes')}
          multiline
          numberOfLines={4}
        />

        <Button
          title={t('clients.newClient')}
          onPress={handleCreateClient}
          loading={saving}
          fullWidth
          style={{ marginTop: spacing.md }}
        />
      </Modal>

      {/* Drawer des détails client */}
      <ClientDetailsDrawer
        visible={drawerVisible}
        client={selectedClient}
        onClose={handleCloseDrawer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1 ,
    marginTop: 8
  },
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
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center'
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16
  },
  countBadge: {
    marginLeft: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12
  },
  emptyState: {
    padding: 40,
    alignItems: 'center'
  },
  emptyIconContainer: {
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
    borderRadius: 8,
    marginTop: 20
  },
  clientRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  clientAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center'
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4
  }
});

export default ClientsScreen;