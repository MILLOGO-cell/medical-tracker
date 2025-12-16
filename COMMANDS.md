# Commandes Utiles

## Installation et démarrage

```bash
# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm start

# Démarrer sur iOS
npm run ios

# Démarrer sur Android
npm run android

# Démarrer sur web
npm run web

# Effacer le cache
expo start -c
```

## Build et déploiement

```bash
# Build pour iOS (nécessite un compte Apple Developer)
eas build --platform ios

# Build pour Android
eas build --platform android

# Build pour les deux plateformes
eas build --platform all

# Publier une mise à jour OTA (Over-The-Air)
eas update
```

## Gestion des packages

```bash
# Ajouter une nouvelle dépendance
npm install package-name

# Ajouter une dépendance de développement
npm install --save-dev package-name

# Supprimer une dépendance
npm uninstall package-name

# Mettre à jour les dépendances
npm update

# Vérifier les dépendances obsolètes
npm outdated
```

## Debugging

```bash
# Voir les logs
npx react-native log-android  # Pour Android
npx react-native log-ios      # Pour iOS

# Debugger avec Flipper
npx react-native doctor

# Analyser la taille du bundle
npx react-native-bundle-visualizer
```

## Commandes Expo CLI utiles

```bash
# Installer Expo CLI globalement
npm install -g expo-cli

# Créer un nouveau projet
expo init mon-projet

# Login à votre compte Expo
expo login

# Publier votre app
expo publish

# Voir la configuration actuelle
expo config

# Mettre à jour Expo SDK
expo upgrade
```

## Tests

```bash
# Installer Jest et React Test Renderer
npm install --save-dev jest react-test-renderer @testing-library/react-native

# Lancer les tests
npm test

# Tests avec couverture
npm test -- --coverage

# Tests en mode watch
npm test -- --watch
```

## Linting et formatting

```bash
# Installer ESLint
npm install --save-dev eslint @react-native-community/eslint-config

# Lancer ESLint
npx eslint .

# Installer Prettier
npm install --save-dev prettier

# Formatter le code
npx prettier --write .
```

## Troubleshooting

### Problème : Metro Bundler ne démarre pas
```bash
# Nettoyer le cache
npm start -- --reset-cache
# ou
expo start -c
```

### Problème : Erreurs de modules natifs
```bash
# iOS - Réinstaller les pods
cd ios && pod install && cd ..

# Android - Clean build
cd android && ./gradlew clean && cd ..
```

### Problème : Watchman errors
```bash
# macOS
brew install watchman

# Linux
sudo apt-get install watchman
```

### Problème : Problèmes de port
```bash
# Changer le port par défaut (19000)
npx expo start --port 8081
```

### Problème : AsyncStorage warnings
```bash
# Solution : Déjà installé dans ce projet
npm install @react-native-async-storage/async-storage
```

### Problème : Réinitialiser complètement le projet
```bash
# Supprimer les caches et node_modules
rm -rf node_modules
rm -rf .expo
rm -rf ios/Pods
rm -rf ios/build
rm -rf android/build
rm -rf android/.gradle

# Réinstaller
npm install
cd ios && pod install && cd ..
```

## Performance

```bash
# Profiler l'application
# Activer le profiler dans l'app
# Dev Menu > Toggle Performance Monitor

# Analyser les re-renders
npm install --save-dev @welldone-software/why-did-you-render
```

## Astuces

### Raccourcis clavier dans le terminal Expo
- `a` - Ouvrir sur Android
- `i` - Ouvrir sur iOS
- `w` - Ouvrir sur web
- `r` - Recharger l'app
- `m` - Basculer le menu
- `d` - Activer/désactiver le mode développeur
- `shift+d` - Basculer la mode performance
- `c` - Effacer le cache et redémarrer

### Variables d'environnement
```bash
# Créer un fichier .env
API_URL=https://api.example.com
API_KEY=your_api_key

# Utiliser dans l'app
import Constants from 'expo-constants';
const apiUrl = Constants.manifest.extra.apiUrl;
```

### Scripts personnalisés utiles
Ajoutez dans `package.json` :
```json
{
  "scripts": {
    "clear": "rm -rf node_modules && npm install",
    "android:clean": "cd android && ./gradlew clean && cd ..",
    "ios:clean": "cd ios && pod deintegrate && pod install && cd ..",
    "test:watch": "jest --watch",
    "lint": "eslint . --ext .js,.jsx",
    "format": "prettier --write \"**/*.{js,jsx,json,md}\""
  }
}
```
