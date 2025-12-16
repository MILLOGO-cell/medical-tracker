# Structure du Projet

## Vue d'ensemble

Ce document explique l'organisation du projet et le rôle de chaque dossier et fichier.

expo-app-starter/
│
├── 📱 App.js                          # Point d'entrée principal de l'application
├── 📄 app.json                        # Configuration Expo
├── 📄 package.json                    # Dépendances et scripts
├── 📄 babel.config.js                 # Configuration Babel
├── 📄 .gitignore                      # Fichiers à ignorer par Git
├── 📄 README.md                       # Documentation principale
├── 📄 EXAMPLES.md                     # Exemples de code
├── 📄 COMMANDS.md                     # Commandes utiles
│
├── 📁 src/                            # Code source de l'application
│   │
│   ├── 📁 components/                 # Composants réutilisables
│   │   ├── Button.js                  # Composant bouton personnalisé
│   │   ├── Card.js                    # Composant carte pour le contenu
│   │   └── index.js                   # Export centralisé des composants
│   │
│   ├── 📁 constants/                  # Constantes et configuration
│   │   └── theme.js                   # Couleurs, espacements, tailles, etc.
│   │
│   ├── 📁 contexts/                   # Context API pour la gestion d'état
│   │   ├── LanguageContext.js         # Gestion multilingue
│   │   └── ThemeContext.js            # Gestion du thème (dark/light)
│   │
│   ├── 📁 hooks/                      # Hooks personnalisés
│   │   └── useApp.js                  # Hook combiné pour thème + langue
│   │
│   ├── 📁 locales/                    # Fichiers de traduction
│   │   ├── en.json                    # Traductions anglaises
│   │   ├── fr.json                    # Traductions françaises
│   │   └── index.js                   # Export des traductions
│   │
│   └── 📁 screens/                    # Écrans de l'application
│       └── HomeScreen.js              # Écran d'accueil
│
└── 📁 assets/                         # Ressources statiques
    └── README.md                      # Guide pour les assets

## Détails des dossiers

### 📁 src/components/

Composants UI réutilisables dans toute l'application.

**Composants actuels :**

- **Button.js** : Bouton personnalisé avec variants (primary, secondary, outline)
- **Card.js** : Conteneur stylisé pour le contenu
- **index.js** : Facilite les imports (`import { Button, Card } from '../components'`)

**Quand ajouter un composant :**

- Utilisé dans plusieurs écrans
- Logique UI réutilisable
- Style cohérent dans l'app

### 📁 src/constants/

Valeurs constantes utilisées dans toute l'application.

**theme.js** contient :

- `Colors` : Palettes pour modes clair et sombre
- `Spacing` : Espacements standardisés (xs, sm, md, lg, xl, xxl)
- `FontSizes` : Tailles de police cohérentes
- `BorderRadius` : Rayons de bordure

**Avantages :**

- Cohérence visuelle
- Changements centralisés
- Meilleure maintenabilité

### 📁 src/contexts/

Contexts React pour la gestion d'état globale.

**LanguageContext.js :**

- Gère la langue actuelle
- Fonction `changeLanguage()` pour changer de langue
- Fonction `t()` pour traduire les clés
- Sauvegarde la préférence dans AsyncStorage

**ThemeContext.js :**

- Gère le thème actuel (light/dark/system)
- Fonction `changeTheme()` pour changer de thème
- Détecte automatiquement le thème système
- Fournit les couleurs appropriées
- Sauvegarde la préférence dans AsyncStorage

**Pourquoi Context API :**

- État partagé sans prop drilling
- Performance optimisée
- API simple et intuitive

### 📁 src/hooks/

Hooks personnalisés pour simplifier l'accès aux données.

**useApp.js :**

- Hook unifié combinant `useTheme()` et `useLanguage()`
- Accès facile à toutes les fonctionnalités
- Évite les imports multiples

**Utilisation :**

```javascript
const { colors, t, changeLanguage, changeTheme } = useApp();
```

### 📁 src/locales/

Fichiers de traduction au format JSON.

**Structure des traductions :**

```json
{
  "section": {
    "key": "Valeur traduite"
  }
}
```

**Accès :**

```javascript
t('section.key')  // Retourne "Valeur traduite"
```

**Ajouter une langue :**

1. Créer `xx.json` (ex: `es.json`)
2. Ajouter à `index.js`
3. Mettre à jour `availableLanguages`

### 📁 src/screens/

Écrans (pages) de l'application.

**HomeScreen.js :**

- Écran de démonstration
- Montre l'utilisation des composants
- Exemples de changement de langue/thème
- Point de départ pour votre app

**Convention de nommage :**

- `[Nom]Screen.js` (ex: `ProfileScreen.js`)
- PascalCase pour les noms
- Un écran = un fichier

### 📁 assets/

Ressources statiques (images, polices, icônes).

**Fichiers requis pour publication :**

- `icon.png` (1024x1024)
- `splash.png` (1284x2778)
- `adaptive-icon.png` (1024x1024)
- `favicon.png` (48x48+)

## Fichiers racine

### App.js

Point d'entrée de l'application.

**Responsabilités :**

- Wrapping avec les providers (Theme, Language)
- Gestion de l'état de chargement
- Affichage de l'écran principal

**Structure :**

```javascript
<ThemeProvider>
  <LanguageProvider>
    <AppContent />
  </LanguageProvider>
</ThemeProvider>
```

### app.json

Configuration Expo.

**Contient :**

- Nom de l'app
- Slug (identifiant unique)
- Version
- Icônes et splash screen
- Configuration iOS/Android
- Orientation
- Permissions

### package.json

Configuration npm.

**Sections importantes :**

- `dependencies` : Packages de production
- `devDependencies` : Packages de développement
- `scripts` : Commandes personnalisées

### babel.config.js

Configuration du transpiler JavaScript.

**Preset Expo :**

- Transformations React Native
- Support JSX
- Polyfills automatiques

## Flux de données

User Action
    ↓
Component
    ↓
useApp() Hook
    ↓
Context (Theme/Language)
    ↓
AsyncStorage (Persistance)
    ↓
UI Update

## Bonnes pratiques

### Organisation des imports

```javascript
// 1. React et libraries externes
import React, { useState } from 'react';
import { View, Text } from 'react-native';

// 2. Hooks et contexts
import { useApp } from '../hooks/useApp';

// 3. Composants
import { Button, Card } from '../components';

// 4. Constantes et utils
import { Colors } from '../constants/theme';
```

### Nommage

- **Composants** : PascalCase (`MyComponent.js`)
- **Hooks** : camelCase avec 'use' (`useMyHook.js`)
- **Constantes** : UPPER_SNAKE_CASE ou PascalCase
- **Fichiers** : Même nom que l'export principal

### Structure d'un composant

```javascript
// 1. Imports
import React from 'react';
import { View } from 'react-native';
import { useApp } from '../hooks/useApp';

// 2. Composant principal
const MyComponent = ({ prop1, prop2 }) => {
  // 3. Hooks
  const { colors } = useApp();
  
  // 4. State et handlers
  const [state, setState] = useState();
  
  // 5. Render
  return <View />;
};

// 6. Styles
const styles = StyleSheet.create({});

// 7. Export
export default MyComponent;
```

## Extensions recommandées

Pour ajouter des fonctionnalités :

- Navigation : `@react-navigation/native`
- Formulaires : `react-hook-form`
- API : `axios` ou `fetch`
- State global : `zustand` ou `redux-toolkit`
- Animations : `react-native-reanimated`
- Icons : `@expo/vector-icons`
- Images : `expo-image`

## Prochaines étapes

1. Ajouter plus d'écrans dans `src/screens/`
2. Créer plus de composants réutilisables
3. Intégrer une navigation
4. Connecter à une API
5. Ajouter des tests
6. Configurer CI/CD
