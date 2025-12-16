import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useApp } from '../hooks/useApp';
import { useSupabase } from '../contexts/SupabaseContext';
import { useProfile } from '../hooks/useProfile';
import { useToast } from '../hooks/useToast';
import { Card, AppText, Input, Button } from '../components';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../config/supabase';
import { Image } from 'react-native';

const ProfileScreen = () => {
  const { colors, spacing, borderRadius, t } = useApp();
  const { user, signOut } = useSupabase();
  const { profile, loading, updateProfile } = useProfile();
  const { showSuccess, showError } = useToast();

  // État pour l'édition du profil
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [saving, setSaving] = useState(false);

  // État pour le changement de mot de passe
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
      setSpecialization(profile.specialization || '');
      setLicenseNumber(profile.license_number || '');
    }
  }, [profile]);

  const handleSaveProfile = async () => {
    setSaving(true);
    const { error } = await updateProfile({
      full_name: fullName,
      phone: phone,
      specialization: specialization,
      license_number: licenseNumber
    });
    setSaving(false);

    if (error) {
      showError('Impossible de sauvegarder', 'Erreur');
    } else {
      showSuccess('Profil mis à jour avec succès !');
      setIsEditing(false);
    }
  };

  const handleChangePassword = async () => {
    // Validations
    if (!currentPassword || !newPassword || !confirmPassword) {
      showError('Veuillez remplir tous les champs', 'Champs requis');
      return;
    }

    if (newPassword.length < 6) {
      showError('Le mot de passe doit contenir au moins 6 caractères', 'Mot de passe trop court');
      return;
    }

    if (newPassword !== confirmPassword) {
      showError('Les mots de passe ne correspondent pas', 'Erreur');
      return;
    }

    setChangingPassword(true);

    // Vérifier l'ancien mot de passe en tentant de se reconnecter
    const { error: signInError } = await useSupabase().signIn(user?.email || '', currentPassword);
    
    if (signInError) {
      setChangingPassword(false);
      showError('Mot de passe actuel incorrect', 'Erreur');
      return;
    }

    // Changer le mot de passe
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    setChangingPassword(false);

    if (error) {
      showError('Impossible de changer le mot de passe', 'Erreur');
    } else {
      showSuccess('Mot de passe changé avec succès !');
      setShowPasswordChange(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnexion',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            showSuccess('À bientôt !', 'Déconnexion');
          }
        }
      ]
    );
  };

  const getInitials = () => {
    if (profile?.full_name) {
      return profile.full_name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2);
    }
    return user?.email?.[0].toUpperCase() || 'U';
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <AppText>Chargement...</AppText>
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ padding: spacing.md }}
    >
      {/* En-tête avec avatar */}
      <Card style={{ alignItems: 'center', marginBottom: spacing.md }}>
        <View 
          style={[
            styles.avatar, 
            { 
              backgroundColor: colors.primary,
              borderRadius: borderRadius.xl
            }
          ]}
        >
          {profile?.avatar_url ? (
            <Image 
              source={{ uri: profile.avatar_url }} 
              style={[styles.avatar, { borderRadius: borderRadius.xl }]}
            />
          ) : (
            <AppText style={{ color: '#FFFFFF', fontSize: 36, fontWeight: 'bold' }}>
              {getInitials()}
            </AppText>
          )}
        </View>

        <AppText variant="h1" style={{ marginTop: spacing.md }}>
          {profile?.full_name || 'Utilisateur'}
        </AppText>
        
        <AppText variant="caption" color={colors.textSecondary}>
          {user?.email}
        </AppText>

        {!isEditing && (
          <TouchableOpacity
            style={[styles.editButton, { borderColor: colors.primary }]}
            onPress={() => setIsEditing(true)}
          >
            <Ionicons name="pencil" size={16} color={colors.primary} />
            <AppText style={{ color: colors.primary, marginLeft: 8 }}>
              Modifier le profil
            </AppText>
          </TouchableOpacity>
        )}
      </Card>

      {/* Informations du profil */}
      <Card style={{ marginBottom: spacing.md }}>
        <AppText variant="h2" style={{ marginBottom: spacing.md }}>
          Informations personnelles
        </AppText>

        <Input
          label="Nom complet"
          value={fullName}
          onChangeText={setFullName}
          disabled={!isEditing}
          placeholder="Jean Dupont"
        />

        <Input
          label="Téléphone"
          value={phone}
          onChangeText={setPhone}
          disabled={!isEditing}
          placeholder="+226 70 12 34 56"
          keyboardType="phone-pad"
        />

        <Input
          label="Spécialisation"
          value={specialization}
          onChangeText={setSpecialization}
          disabled={!isEditing}
          placeholder="Médecine traditionnelle"
        />

        <Input
          label="Numéro de licence"
          value={licenseNumber}
          onChangeText={setLicenseNumber}
          disabled={!isEditing}
          placeholder="LIC-12345"
        />

        {isEditing && (
          <View style={styles.buttonRow}>
            <Button
              title="Annuler"
              variant="outline"
              onPress={() => {
                setIsEditing(false);
                if (profile) {
                  setFullName(profile.full_name || '');
                  setPhone(profile.phone || '');
                  setSpecialization(profile.specialization || '');
                  setLicenseNumber(profile.license_number || '');
                }
              }}
              style={{ flex: 1, marginRight: spacing.xs }}
            />
            <Button
              title="Enregistrer"
              onPress={handleSaveProfile}
              loading={saving}
              style={{ flex: 1, marginLeft: spacing.xs }}
            />
          </View>
        )}
      </Card>

      {/* Sécurité */}
      <Card style={{ marginBottom: spacing.md }}>
        <AppText variant="h2" style={{ marginBottom: spacing.sm }}>
          Sécurité
        </AppText>

        {!showPasswordChange ? (
          <Button
            title="Changer le mot de passe"
            variant="outline"
            fullWidth
            icon={<Ionicons name="lock-closed-outline" size={20} color={colors.primary} />}
            iconPosition="left"
            onPress={() => setShowPasswordChange(true)}
          />
        ) : (
          <>
            <Input
              label="Mot de passe actuel"
              value={currentPassword}
              onChangeText={setCurrentPassword}
              secureTextEntry
              showPasswordToggle
              placeholder="••••••••"
            />

            <Input
              label="Nouveau mot de passe"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
              showPasswordToggle
              placeholder="••••••••"
              helperText="Minimum 6 caractères"
            />

            <Input
              label="Confirmer le mot de passe"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              showPasswordToggle
              placeholder="••••••••"
            />

            <View style={styles.buttonRow}>
              <Button
                title="Annuler"
                variant="outline"
                onPress={() => {
                  setShowPasswordChange(false);
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                }}
                style={{ flex: 1, marginRight: spacing.xs }}
              />
              <Button
                title="Changer"
                onPress={handleChangePassword}
                loading={changingPassword}
                style={{ flex: 1, marginLeft: spacing.xs }}
              />
            </View>
          </>
        )}
      </Card>

      {/* Compte */}
      <Card>
        <AppText variant="h2" style={{ marginBottom: spacing.sm }}>
          Compte
        </AppText>
        <AppText variant="caption" color={colors.textSecondary} style={{ marginBottom: spacing.md }}>
          Membre depuis {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('fr-FR') : 'N/A'}
        </AppText>
        <Button
          title="Se déconnecter"
          variant="danger"
          onPress={handleSignOut}
          fullWidth
          icon={<Ionicons name="log-out-outline" size={20} color="#FFFFFF" />}
          iconPosition="left"
        />
      </Card>

      {/* Espace en bas */}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  avatar: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 12
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 8
  }
});

export default ProfileScreen;