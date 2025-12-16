import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useApp } from '../hooks/useApp';
import { supabase } from '../config/supabase';
import { useToast } from '../hooks/useToast';
import { Input, Button, AppText, Card } from '../components';
import { Ionicons } from '@expo/vector-icons';

interface ResetPasswordScreenProps {
  navigation: any;
  route: any;
}

const ResetPasswordScreen = ({ navigation, route }: ResetPasswordScreenProps) => {
  const { colors, spacing } = useApp();
  const { showSuccess, showError } = useToast();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const validatePassword = (): boolean => {
    if (!newPassword || !confirmPassword) {
      showError('Veuillez remplir tous les champs', 'Champs requis');
      return false;
    }

    if (newPassword.length < 6) {
      showError('Le mot de passe doit contenir au moins 6 caractères', 'Mot de passe trop court');
      return false;
    }

    if (newPassword !== confirmPassword) {
      showError('Les mots de passe ne correspondent pas', 'Erreur');
      return false;
    }

    return true;
  };

  const handleResetPassword = async () => {
    if (!validatePassword()) return;

    setLoading(true);
    
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        showError('Impossible de réinitialiser le mot de passe', 'Erreur');
      } else {
        showSuccess('Votre mot de passe a été réinitialisé avec succès', 'Succès');
        setTimeout(() => {
          navigation.navigate('Login');
        }, 1500);
      }
    } catch (error) {
      showError('Une erreur est survenue', 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
          <Ionicons name="lock-closed" size={48} color={colors.primary} />
        </View>

        <AppText variant="h1" style={{ textAlign: 'center', marginTop: spacing.lg, marginBottom: spacing.sm }}>
          Nouveau mot de passe
        </AppText>
        
        <AppText 
          variant="body" 
          color={colors.textSecondary}
          style={{ textAlign: 'center', marginBottom: spacing.xl }}
        >
          Choisissez un nouveau mot de passe sécurisé
        </AppText>

        <Card>
          <Input
            label="Nouveau mot de passe"
            placeholder="••••••••"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            showPasswordToggle
          />

          <Input
            label="Confirmer le mot de passe"
            placeholder="••••••••"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            showPasswordToggle
          />

          <View style={[styles.infoBox, { backgroundColor: colors.primary + '10', borderColor: colors.primary + '30' }]}>
            <Ionicons name="information-circle" size={20} color={colors.primary} />
            <AppText variant="caption" color={colors.text} style={{ marginLeft: spacing.sm, flex: 1 }}>
              Le mot de passe doit contenir au moins 6 caractères
            </AppText>
          </View>

          <Button
            title="Réinitialiser le mot de passe"
            onPress={handleResetPassword}
            loading={loading}
            fullWidth
            style={{ marginTop: spacing.md }}
          />

          <Button
            title="Retour à la connexion"
            onPress={() => navigation.navigate('Login')}
            variant="secondary"
            fullWidth
            style={{ marginTop: spacing.sm }}
          />
        </Card>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 16
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center'
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 12
  }
});

export default ResetPasswordScreen;