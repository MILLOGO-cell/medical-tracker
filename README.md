# 🌿 Médecine Traditionnelle - App de Gestion

Application mobile professionnelle pour les praticiens de médecine traditionnelle, développée avec React Native Expo. Gérez vos clients, remèdes, traitements et suivez l'administration des soins avec un système de notifications intelligent.

## ✨ Fonctionnalités principales

### 👥 Gestion des clients
- Fiche complète du client (coordonnées, date de naissance, notes)
- Historique des traitements
- Recherche rapide
- Statistiques par client

### 🧪 Catalogue de produits
- **Ingrédients** : Base de données avec niveaux de risque (1-5)
- **Produits commerciaux** : Composition détaillée avec ingrédients
- **Remèdes** : Recettes combinant produits et ingrédients bruts
- Organisation en trois onglets séparés

### 💊 Gestion des traitements
- Prescription de remèdes aux clients
- Calendrier de prise avec horaires personnalisés
- Durée configurable
- Statut (actif, terminé, annulé)

### 🔔 Notifications intelligentes
- Rappels automatiques aux horaires de prise
- Reprogrammation lors de modifications de traitement
- Gestion persistante avec AsyncStorage
- Interface de test pour développeurs

### 🌍 Multilingue & Thèmes
- Support Français/Anglais
- Modes clair, sombre et automatique
- Persistance des préférences utilisateur

### 🔐 Authentification & Base de données
- Connexion sécurisée via Supabase
- Base de données PostgreSQL
- Row Level Security (RLS)
- Synchronisation en temps réel

## 📁 Architecture du projet
```
expo-app-starter/
├── App.tsx                          # Point d'entrée principal
├── src/
│   ├── components/                  # Composants réutilisables
│   │   ├── AppText.tsx              # Texte avec support multilingue
│   │   ├── Button.tsx               # Bouton personnalisable
│   │   ├── Card.tsx                 # Carte conteneur
│   │   ├── Input.tsx                # Champ de saisie
│   │   ├── Modal.tsx                # Modal drawer
│   │   ├── TabNavigator.tsx         # Navigation par onglets
│   │   ├── ClientDetailsDrawer.tsx  # Détails client
│   │   ├── ProductDetailsDrawer.tsx # Détails produit
│   │   ├── IngredientDetailsDrawer.tsx # Détails ingrédient
│   │   ├── TreatmentDetailsDrawer.tsx # Détails traitement
│   │   ├── AddProductModal.tsx      # Ajout produit à remède
│   │   └── AddIngredientModal.tsx   # Ajout ingrédient à remède
│   ├── config/
│   │   └── supabase.ts              # Configuration Supabase
│   ├── constants/
│   │   └── theme.ts                 # Couleurs et thèmes
│   ├── contexts/                    # Context API
│   │   ├── LanguageContext.tsx      # Gestion langue
│   │   ├── ThemeContext.tsx         # Gestion thème
│   │   ├── PreferencesContext.tsx   # Préférences utilisateur
│   │   └── SupabaseContext.tsx      # Session Supabase
│   ├── hooks/                       # Hooks personnalisés
│   │   ├── useApp.ts                # Hook principal
│   │   ├── useClients.ts            # CRUD clients
│   │   ├── useProducts.ts           # CRUD produits/ingrédients
│   │   ├── useRemedies.ts           # CRUD remèdes
│   │   ├── useTreatments.ts         # CRUD traitements
│   │   ├── useNotifications.ts      # Gestion notifications
│   │   └── useToast.ts              # Messages toast
│   ├── locales/                     # Traductions
│   │   ├── en.json                  # Anglais
│   │   ├── fr.json                  # Français
│   │   └── index.ts
│   ├── navigation/
│   │   ├── types.ts                 # Types navigation
│   │   ├── MoreStackNavigator.tsx   # Stack Plus
│   │   └── ProductsStackNavigator.tsx # Stack Catalogue
│   ├── screens/                     # Écrans
│   │   ├── HomeScreen.tsx           # Tableau de bord
│   │   ├── ClientsScreen.tsx        # Liste clients
│   │   ├── ProductsScreen.tsx       # Catalogue (tabs)
│   │   ├── CreateRemedyScreen.tsx   # Création remède
│   │   ├── TreatmentsScreen.tsx     # Liste traitements
│   │   ├── LoginScreen.tsx          # Connexion
│   │   ├── MoreScreen.tsx           # Menu Plus
│   │   ├── ProfileScreen.tsx        # Profil utilisateur
│   │   ├── SettingsScreen.tsx       # Paramètres
│   │   └── NotificationsScreen.tsx  # Historique notifications
│   └── utils/
│       └── notificationScheduler.ts # Planification notifications
├── assets/
├── package.json
└── app.json
```

## 🗄️ Schéma de base de données

### Tables principales

- **clients** : Informations des patients
- **diseases** : Maladies référencées
- **ingredients** : Ingrédients avec niveau de risque
- **products** : Produits commerciaux
- **product_ingredients** : Composition des produits
- **remedies** : Recettes de remèdes
- **remedy_products** : Produits dans les remèdes
- **remedy_ingredients** : Ingrédients bruts dans les remèdes
- **treatments** : Prescriptions de traitements
- **treatment_logs** : Historique des prises
- **user_profiles** : Profils des praticiens

### Relations clés
```
INGREDIENTS → PRODUCTS (via product_ingredients)
PRODUCTS + INGREDIENTS → REMEDIES (via remedy_products + remedy_ingredients)
REMEDIES → TREATMENTS → CLIENTS
```

## 🚀 Installation

### Prérequis

- Node.js v18+
- npm ou yarn
- Expo CLI
- Compte Supabase

### Configuration

1. **Cloner et installer**
```bash
   git clone [repository]
   cd expo-app-starter
   npm install
```

2. **Configuration Supabase**
   
   Créer `src/config/supabase.ts` :
```typescript
   import 'react-native-url-polyfill/auto';
   import { createClient } from '@supabase/supabase-js';
   import AsyncStorage from '@react-native-async-storage/async-storage';

   const supabaseUrl = 'VOTRE_URL';
   const supabaseAnonKey = 'VOTRE_CLÉ';

   export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
     auth: {
       storage: AsyncStorage,
       autoRefreshToken: true,
       persistSession: true,
       detectSessionInUrl: false,
     },
   });
```

3. **Lancer l'application**
```bash
   npx expo start
```

## 💡 Guide d'utilisation

### Créer un remède

1. Onglet **Catalogue** → **Remèdes** → Bouton **+**
2. Renseigner les informations de base (nom, préparation, posologie)
3. Ajouter des **produits commerciaux** via le modal
4. Ajouter des **ingrédients bruts** via le modal
5. Enregistrer

### Prescrire un traitement

1. Sélectionner un client
2. Bouton **Nouveau traitement**
3. Choisir un remède dans le catalogue
4. Définir la durée et les horaires de prise
5. Les notifications sont automatiquement programmées

### Gérer les notifications

- Les notifications se déclenchent automatiquement aux horaires définis
- Modifications de traitement = reprogrammation automatique
- Historique consultable dans **Plus → Notifications**

## 🎨 Personnalisation

### Couleurs du thème

Modifier `src/constants/theme.ts` :
```typescript
export const Colors = {
  light: {
    primary: '#007AFF',
    background: '#F2F2F7',
    // ...
  },
  dark: {
    primary: '#0A84FF',
    background: '#000000',
    // ...
  }
};
```

### Ajouter une traduction

Dans `src/locales/fr.json` et `en.json` :
```json
{
  "nouvelleCle": {
    "titre": "Mon titre"
  }
}
```

Utilisation :
```typescript
const { t } = useApp();
{t('nouvelleCle.titre')}
```

## 📦 Dépendances principales

- **React Native 0.81.5** - Framework mobile
- **Expo SDK 54** - Outils de développement
- **React Navigation 6** - Navigation
- **Supabase** - Backend & Auth
- **Expo Notifications** - Notifications locales
- **AsyncStorage** - Persistance locale
- **React Native Picker** - Sélecteurs natifs

## 🔧 Scripts disponibles
```bash
npm start          # Démarrer Expo
npm run android    # Lancer sur Android
npm run ios        # Lancer sur iOS
npm run web        # Lancer sur navigateur
```

## 🧪 Fonctionnalités de test

### NotificationTestScreen

Écran de test pour valider le système de notifications :
- Planification immédiate
- Vérification des permissions
- Logs détaillés

Décommenter dans `MoreStackNavigator.tsx` pour activer.

## 📱 Déploiement

### Build de production
```bash
# Android
eas build --platform android

# iOS
eas build --platform ios
```

### Configuration EAS

Créer `eas.json` :
```json
{
  "build": {
    "production": {
      "android": {
        "buildType": "apk"
      },
      "ios": {
        "simulator": false
      }
    }
  }
}
```

## 🤝 Contribution

Les améliorations sont les bienvenues. Merci de :

1. Fork le projet
2. Créer une branche (`git checkout -b feature/amelioration`)
3. Commit (`git commit -m 'Ajout fonctionnalité'`)
4. Push (`git push origin feature/amelioration`)
5. Ouvrir une Pull Request

## 📄 Licence

MIT License - Libre d'utilisation

## 👨‍💻 Auteur

**Ouettéré Nicolas MILLOGO**  
📍 Ouagadougou, Burkina Faso  
📅 2025

---

Créé avec ❤️ pour faciliter le travail des praticiens de médecine traditionnelle

## 🆘 Support

Pour toute question ou problème :
- Ouvrir une issue sur GitHub
- Consulter la documentation Expo : https://docs.expo.dev/