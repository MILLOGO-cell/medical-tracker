import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Platform, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from '../hooks/useApp';
import { useSupabase } from '../contexts/SupabaseContext';
import { useToast } from '../hooks/useToast';
import { Input, Button, AppText, Card, Checkbox, Modal } from '../components';

const REMEMBER_EMAIL_KEY = '@remember_email';

const LoginScreen = () => {
  const insets = useSafeAreaInsets();
  const { colors, spacing, t } = useApp();
  const { signIn, resetPassword } = useSupabase();
  const { showSuccess, showError, showInfo } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const [forgotPasswordVisible, setForgotPasswordVisible] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  useEffect(() => {
    loadRememberedEmail();
  }, []);

  const loadRememberedEmail = async () => {
    try {
      const savedEmail = await AsyncStorage.getItem(REMEMBER_EMAIL_KEY);
      if (savedEmail) {
        setEmail(savedEmail);
        setRememberMe(true);
      }
    } catch (error) {
      console.error('Error loading remembered email:', error);
    }
  };

  const saveRememberedEmail = async (emailToSave: string) => {
    try {
      await AsyncStorage.setItem(REMEMBER_EMAIL_KEY, emailToSave);
    } catch (error) {
      console.error('Error saving email:', error);
    }
  };

  const clearRememberedEmail = async () => {
    try {
      await AsyncStorage.removeItem(REMEMBER_EMAIL_KEY);
    } catch (error) {
      console.error('Error clearing email:', error);
    }
  };

  const handleSignIn = async () => {
    if (!email || !password) {
      showError('Veuillez remplir tous les champs', 'Champs requis');
      return;
    }

    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);

    if (error) {
      showError('Email ou mot de passe incorrect', 'Connexion échouée');
    } else {
      if (rememberMe) {
        await saveRememberedEmail(email);
      } else {
        await clearRememberedEmail();
      }
      showSuccess('Vous êtes maintenant connecté !', 'Bienvenue');
    }
  };

  const handleForgotPassword = async () => {
    if (!resetEmail) {
      showError('Veuillez entrer votre adresse email', 'Email requis');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(resetEmail)) {
      showError('Veuillez entrer une adresse email valide', 'Email invalide');
      return;
    }

    setResetLoading(true);
    const { error } = await resetPassword(resetEmail);
    setResetLoading(false);

    if (error) {
      showError('Impossible d\'envoyer l\'email de réinitialisation', 'Erreur');
    } else {
      showSuccess('Un email de réinitialisation a été envoyé', 'Email envoyé');
      setForgotPasswordVisible(false);
      setResetEmail('');
    }
  };

  const openForgotPassword = () => {
    setResetEmail(email);
    setForgotPasswordVisible(true);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + spacing.xl,
            paddingBottom: insets.bottom + spacing.xl
          }
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <Image
            source={require('../../assets/icon.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <AppText variant="h1" style={{ textAlign: 'center', marginTop: spacing.lg, marginBottom: spacing.sm }}>
          Medical Tracker
        </AppText>
        
        <AppText 
          variant="body" 
          color={colors.textSecondary}
          style={{ textAlign: 'center', marginBottom: spacing.xl }}
        >
          Connectez-vous avec vos identifiants
        </AppText>

        <Card style={{ maxWidth: 500, width: '100%', alignSelf: 'center' }}>
          <Input
            label="Email"
            placeholder="votre@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />

          <Input
            label="Mot de passe"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            showPasswordToggle
          />

          <View style={styles.rememberRow}>
            <Checkbox
              checked={rememberMe}
              onPress={() => setRememberMe(!rememberMe)}
              label="Se souvenir de moi"
              labelPosition="right"
            />
          </View>

          <Button
            title="Se connecter"
            onPress={handleSignIn}
            loading={loading}
            fullWidth
            style={{ marginTop: spacing.md }}
          />

          <TouchableOpacity 
            onPress={openForgotPassword}
            style={{ marginTop: spacing.md, alignItems: 'center' }}
          >
            <AppText 
              variant="body" 
              style={{ color: colors.primary, fontWeight: '600' }}
            >
              Mot de passe oublié ?
            </AppText>
          </TouchableOpacity>

          <AppText 
            variant="caption" 
            color={colors.textSecondary}
            style={{ textAlign: 'center', marginTop: spacing.lg }}
          >
            Accès réservé aux praticiens autorisés
          </AppText>
        </Card>
      </ScrollView>

      <Modal
        visible={forgotPasswordVisible}
        onClose={() => {
          setForgotPasswordVisible(false);
          setResetEmail('');
        }}
        title="Mot de passe oublié"
      >
        <AppText variant="body" color={colors.textSecondary} style={{ marginBottom: spacing.md }}>
          Entrez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
        </AppText>

        <Input
          label="Email"
          placeholder="votre@email.com"
          value={resetEmail}
          onChangeText={setResetEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />

        <Button
          title="Envoyer le lien de réinitialisation"
          onPress={handleForgotPassword}
          loading={resetLoading}
          fullWidth
          style={{ marginTop: spacing.md }}
        />

        <Button
          title="Annuler"
          onPress={() => {
            setForgotPasswordVisible(false);
            setResetEmail('');
          }}
          variant="secondary"
          fullWidth
          style={{ marginTop: spacing.sm }}
        />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 16
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 8
  },
  logo: {
    width: 80,
    height: 80
  },
  rememberRow: {
    marginTop: 12,
    marginBottom: 8
  }
});

export default LoginScreen;