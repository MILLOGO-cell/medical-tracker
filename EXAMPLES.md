# Exemples d'utilisation

## 1. Créer un nouvel écran

```javascript
// src/screens/ProfileScreen.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useApp } from '../hooks/useApp';
import { Button, Card } from '../components';

const ProfileScreen = () => {
  const { colors, spacing, t } = useApp();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Card>
        <Text style={[styles.title, { color: colors.text }]}>
          {t('profile.title')}
        </Text>
        <Text style={{ color: colors.textSecondary }}>
          {t('profile.email')}: user@example.com
        </Text>
        <Button
          title={t('profile.logout')}
          onPress={() => console.log('Logout')}
          style={{ marginTop: spacing.md }}
        />
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 16
  }
});

export default ProfileScreen;
```

## 2. Ajouter une navigation (React Navigation)

### Installation

```bash
npm install @react-navigation/native @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context
```

### Configuration

```javascript
// App.js
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const AppContent = () => {
  const { colors, isDark } = useApp();

  return (
    <NavigationContainer theme={{
      dark: isDark,
      colors: {
        primary: colors.primary,
        background: colors.background,
        card: colors.card,
        text: colors.text,
        border: colors.border,
        notification: colors.notification
      }
    }}>
      <Tab.Navigator>
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
};
```

## 3. Ajouter un formulaire

```javascript
import React, { useState } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { useApp } from '../hooks/useApp';
import { Button, Card } from '../components';

const LoginScreen = () => {
  const { colors, spacing, borderRadius, t } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    console.log('Login:', email, password);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Card>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.background,
              color: colors.text,
              borderColor: colors.border,
              borderRadius: borderRadius.md,
              padding: spacing.sm
            }
          ]}
          placeholder={t('profile.email')}
          placeholderTextColor={colors.textSecondary}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.background,
              color: colors.text,
              borderColor: colors.border,
              borderRadius: borderRadius.md,
              padding: spacing.sm,
              marginTop: spacing.sm
            }
          ]}
          placeholder="Password"
          placeholderTextColor={colors.textSecondary}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <Button
          title="Login"
          onPress={handleLogin}
          style={{ marginTop: spacing.md }}
        />
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center'
  },
  input: {
    borderWidth: 1
  }
});
```

## 4. Utiliser AsyncStorage pour sauvegarder des données

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

// Sauvegarder
const saveUserData = async (userData) => {
  try {
    await AsyncStorage.setItem('@user_data', JSON.stringify(userData));
  } catch (error) {
    console.error('Error saving data:', error);
  }
};

// Charger
const loadUserData = async () => {
  try {
    const data = await AsyncStorage.getItem('@user_data');
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error loading data:', error);
    return null;
  }
};

// Supprimer
const clearUserData = async () => {
  try {
    await AsyncStorage.removeItem('@user_data');
  } catch (error) {
    console.error('Error clearing data:', error);
  }
};
```

## 5. Créer un composant de liste

```javascript
import React from 'react';
import { FlatList, View, Text, TouchableOpacity } from 'react-native';
import { useApp } from '../hooks/useApp';
import { Card } from '../components';

const ItemList = ({ items, onItemPress }) => {
  const { colors, spacing } = useApp();

  const renderItem = ({ item }) => (
    <TouchableOpacity onPress={() => onItemPress(item)}>
      <Card style={{ marginBottom: spacing.sm }}>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '600' }}>
          {item.title}
        </Text>
        <Text style={{ color: colors.textSecondary, marginTop: 4 }}>
          {item.description}
        </Text>
      </Card>
    </TouchableOpacity>
  );

  return (
    <FlatList
      data={items}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ padding: spacing.md }}
    />
  );
};
```

## 6. Intégration d'API

```javascript
// src/services/api.js
const API_URL = 'https://api.example.com';

export const fetchData = async () => {
  try {
    const response = await fetch(`${API_URL}/data`);
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

export const postData = async (data) => {
  try {
    const response = await fetch(`${API_URL}/data`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Utilisation dans un composant
import { fetchData } from '../services/api';

const DataScreen = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadData();
  }, []);
  
  const loadData = async () => {
    try {
      const result = await fetchData();
      setData(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  
  // ...
};
```

## 7. Gestion des erreurs globale

```javascript
// src/contexts/ErrorContext.js
import React, { createContext, useContext, useState } from 'react';

const ErrorContext = createContext();

export const ErrorProvider = ({ children }) => {
  const [error, setError] = useState(null);

  const showError = (message) => {
    setError(message);
    setTimeout(() => setError(null), 3000);
  };

  return (
    <ErrorContext.Provider value={{ error, showError }}>
      {children}
    </ErrorContext.Provider>
  );
};

export const useError = () => useContext(ErrorContext);
```

## 8. Modal personnalisé

```javascript
import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useApp } from '../hooks/useApp';
import { Button } from '../components';

const CustomModal = ({ visible, title, message, onConfirm, onCancel }) => {
  const { colors, spacing, borderRadius } = useApp();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onCancel}
      >
        <View
          style={[
            styles.modal,
            {
              backgroundColor: colors.card,
              borderRadius: borderRadius.lg,
              padding: spacing.lg
            }
          ]}
        >
          <Text style={[styles.title, { color: colors.text }]}>
            {title}
          </Text>
          <Text style={[styles.message, { color: colors.textSecondary }]}>
            {message}
          </Text>
          <View style={styles.buttons}>
            <Button
              title="Cancel"
              variant="outline"
              onPress={onCancel}
              style={{ flex: 1, marginRight: spacing.sm }}
            />
            <Button
              title="Confirm"
              onPress={onConfirm}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  modal: {
    width: '100%',
    maxWidth: 400
  },
  title: {
    fontSize: 20,
    fontWeight: 'medium',
    marginBottom: 12
  },
  message: {
    fontSize: 16,
    marginBottom: 24
  },
  buttons: {
    flexDirection: 'row'
  }
});
```
