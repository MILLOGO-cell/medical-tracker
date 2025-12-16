# 📱 Application de Suivi Médical & Notation de Produits

## 🎯 Description du Projet

Application mobile (iOS/Android) pour praticiens de santé traditionnelle permettant de :

1. Cataloguer et noter les produits/ingrédients (risques, bienfaits)
2. Gérer une base de données maladies/remèdes traditionnels
3. Enregistrer et suivre les clients
4. Créer des traitements avec rappels automatiques quotidiens

---

## ✨ Fonctionnalités Principales

### 1. Gestion Produits & Ingrédients

- ✅ Cataloguer produits avec photos
- ✅ Lister ingrédients par produit
- ✅ Notation des risques (1-5 étoiles)
- ✅ Recherche et filtres
- ✅ Catégorisation (alimentaire, cosmétique, etc.)

### 2. Base de Données Médicale

- ✅ Liste des maladies/pathologies
- ✅ Symptômes associés
- ✅ Remèdes traditionnels
- ✅ Ingrédients des remèdes
- ✅ Mode de préparation
- ✅ Posologie recommandée

### 3. Gestion Clients

- ✅ Fiche client (nom, contact, notes)
- ✅ Historique des consultations
- ✅ Traitements en cours
- ✅ Traitements passés
- ✅ Photos/documents liés

### 4. Suivi de Traitements avec Rappels

- ✅ Créer traitement (client + remède + durée)
- ✅ Définir horaire de prise (ex: 9h00, 14h00, 21h00)
- ✅ **Rappels automatiques quotidiens** pendant toute la durée
- ✅ Confirmation de prise (cocher)
- ✅ Notes par prise
- ✅ Alertes en cas d'oubli

---

## 🛠️ Stack Technique

### Frontend

```text
Framework: React Native avec Expo SDK 54
Langage: TypeScript
Navigation: React Navigation v6
Icônes: @expo/vector-icons (Ionicons)
Gestes: React Native Gesture Handler
Stockage local: AsyncStorage
```

### Architecture Frontend

```text
src/
├── components/           # Composants réutilisables
│   ├── Button.tsx       # Bouton personnalisé
│   ├── Card.tsx         # Carte
│   ├── AppText.tsx      # Texte avec préférences
│   ├── Input.tsx        # Champ de saisie
│   ├── Checkbox.tsx     # Case à cocher
│   └── Switch.tsx       # Interrupteur
├── contexts/            # Contexts React
│   ├── ThemeContext.tsx         # Gestion thème (light/dark/system)
│   ├── LanguageContext.tsx      # Multilangue (FR/EN)
│   └── PreferencesContext.tsx   # Préférences utilisateur
├── hooks/               # Hooks personnalisés
│   ├── useApp.ts        # Hook principal
│   └── useAnimations.ts # Hook animations
├── screens/             # Écrans
│   ├── HomeScreen.tsx
│   ├── ExploreScreen.tsx
│   ├── SettingsScreen.tsx
│   └── ProfileScreen.tsx
├── constants/           # Constantes
│   └── theme.ts         # Couleurs, espacements, polices
└── locales/             # Traductions
    ├── en.json
    ├── fr.json
    └── index.ts
```

### Fonctionnalités Frontend Actuelles

- ✅ Système de thème (clair/sombre/système)
- ✅ Multilangue (Français/Anglais)
- ✅ Taille de police ajustable (petit/normal/grand)
- ✅ Préférences animations
- ✅ Préférences notifications
- ✅ Navigation par onglets (4 screens)
- ✅ Pull-to-refresh
- ✅ Composants UI complets et responsifs

---

## ☁️ Backend-as-a-Service (BaaS)

### Solution Choisie: **Supabase** (Gratuit)

**Pourquoi Supabase ?**

- ✅ Gratuit jusqu'à 50,000 utilisateurs actifs/mois
- ✅ PostgreSQL (base de données relationnelle robuste)
- ✅ Authentification intégrée
- ✅ API REST automatique
- ✅ Storage pour photos
- ✅ Edge Functions pour logique serveur
- ✅ Temps réel (subscriptions)
- ✅ Migration facile si besoin

**Limites du Plan Gratuit :**

- 500 MB base de données
- 1 GB stockage fichiers
- 2 GB bande passante/mois
- 50,000 utilisateurs actifs/mois
- 500,000 Edge Functions invocations/mois

**Suffisant pour :** Plusieurs années avec <1000 patients actifs

---

## 🗄️ Architecture Base de Données (Supabase)

### Tables Principales

#### 1. Products (Produits)

```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  brand TEXT,
  category TEXT,
  barcode TEXT UNIQUE,
  image_url TEXT,
  average_rating DECIMAL(2,1),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 2. Ingredients (Ingrédients)

```sql
CREATE TABLE ingredients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  risk_level INTEGER CHECK (risk_level BETWEEN 1 AND 5),
  category TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 3. Product_Ingredients (Relation)

```sql
CREATE TABLE product_ingredients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  ingredient_id UUID REFERENCES ingredients(id) ON DELETE CASCADE,
  quantity TEXT,
  percentage DECIMAL(5,2),
  UNIQUE(product_id, ingredient_id)
);
```

#### 4. Diseases (Maladies)

```sql
CREATE TABLE diseases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  symptoms TEXT[],
  description TEXT,
  category TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 5. Remedies (Remèdes Traditionnels)

```sql
CREATE TABLE remedies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  disease_id UUID REFERENCES diseases(id),
  ingredients TEXT[],
  preparation TEXT,
  dosage TEXT,
  duration_days INTEGER,
  precautions TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 6. Clients (Patients)

```sql
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  practitioner_id UUID REFERENCES auth.users(id),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  date_of_birth DATE,
  gender TEXT,
  address TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 7. Treatments (Traitements)

```sql
CREATE TABLE treatments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  disease_id UUID REFERENCES diseases(id),
  remedy_id UUID REFERENCES remedies(id),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  duration_days INTEGER NOT NULL,
  dosage_times TIME[] NOT NULL, -- Ex: ['09:00', '14:00', '21:00']
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 8. Treatment_Logs (Journal des Prises)

```sql
CREATE TABLE treatment_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  treatment_id UUID REFERENCES treatments(id) ON DELETE CASCADE,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME NOT NULL,
  taken BOOLEAN DEFAULT FALSE,
  taken_at TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 9. User_Profiles (Profils Praticiens)

```sql
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  full_name TEXT,
  specialization TEXT,
  license_number TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🔔 Système de Notifications

### Solution: **Expo Push Notifications + Supabase Edge Functions**

**Architecture :**

```text
1. Création traitement → Enregistre dans Supabase
2. Supabase Edge Function (cron quotidien à 8h00)
3. Vérifie traitements actifs pour aujourd'hui
4. Envoie notifications via Expo Push API
5. Client reçoit notification à l'heure programmée
```

**Expo Push Notifications :**

- ✅ 100% Gratuit
- ✅ Notifications illimitées
- ✅ iOS + Android
- ✅ Déclenché depuis serveur

**Supabase Edge Functions (Deno) :**

```typescript
// Fonction qui tourne tous les jours
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

serve(async (req) => {
  // 1. Récupérer traitements actifs
  const { data: treatments } = await supabase
    .from('treatments')
    .select(`
      *,
      client:clients(*),
      remedy:remedies(*)
    `)
    .eq('status', 'active')
    .lte('start_date', today)
    .gte('end_date', today);

  // 2. Pour chaque traitement, envoyer notification
  for (const treatment of treatments) {
    for (const time of treatment.dosage_times) {
      await sendPushNotification({
        to: treatment.client.push_token,
        title: `Rappel Traitement`,
        body: `${treatment.client.first_name}, prenez ${treatment.remedy.name}`,
        data: { treatment_id: treatment.id }
      });
    }
  }

  return new Response('OK');
})
```

**Cron Supabase (pg_cron) :**

```sql
-- Déclenche la fonction tous les jours à 8h00
SELECT cron.schedule(
  'send-treatment-reminders',
  '0 8 * * *',
  $$
  SELECT net.http_post(
    url:='https://[project].supabase.co/functions/v1/send-reminders',
    headers:='{"Content-Type": "application/json"}'::jsonb
  );
  $$
);
```

---

## 🔐 Sécurité & Authentification

### Row Level Security (RLS) Supabase

```sql
-- Les praticiens ne voient que leurs propres clients
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only see their own clients"
ON clients FOR SELECT
USING (auth.uid() = practitioner_id);

-- Les praticiens ne peuvent modifier que leurs propres traitements
ALTER TABLE treatments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own treatments"
ON treatments FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM clients
    WHERE clients.id = treatments.client_id
    AND clients.practitioner_id = auth.uid()
  )
);
```

---

## 📅 Plan d'Implémentation

### Phase 1 : Setup Backend (Supabase)

- [ ] Créer compte Supabase
- [ ] Créer toutes les tables
- [ ] Configurer RLS (sécurité)
- [ ] Setup authentification
- [ ] Tester API REST

### Phase 2 : Intégration Frontend

- [ ] Installer `@supabase/supabase-js`
- [ ] Créer `SupabaseContext.tsx`
- [ ] Écrans d'authentification (Login/Register)
- [ ] Intégrer API dans les écrans

### Phase 3 : Écrans CRUD

- [ ] Écran liste produits
- [ ] Écran ajout/édition produit
- [ ] Écran liste clients
- [ ] Écran fiche client
- [ ] Écran maladies/remèdes
- [ ] Écran création traitement

### Phase 4 : Notifications

- [ ] Setup Expo Push Notifications
- [ ] Demander permission utilisateur
- [ ] Enregistrer push token dans Supabase
- [ ] Créer Edge Function pour envoi
- [ ] Setup cron quotidien
- [ ] Tester réception notifications

### Phase 5 : Features Avancées

- [ ] Recherche produits par barcode (scanner)
- [ ] Export PDF des traitements
- [ ] Statistiques (graphiques)
- [ ] Partage de fiches clients
- [ ] Mode offline (cache local)

---

## 💰 Coûts Estimés

### Phase MVP (0-1000 utilisateurs)

### Total : 0€/mois**

- Supabase : Gratuit
- Expo : Gratuit
- Notifications : Gratuit
- Hébergement : Gratuit

### Phase Croissance (1000-10,000 utilisateurs)

### Total : 0-25€/mois**

- Supabase Pro (si >500MB) : 25€/mois
- Reste gratuit

### Phase Scale (>10,000 utilisateurs)

### Total : 25-100€/mois**

- Supabase Pro : 25€/mois
- Compute add-ons : Variable
- CDN : Variable

---

## 🚀 Prochaines Étapes

1. **Maintenant** : Créer compte Supabase
2. **Ensuite** : Setup base de données
3. **Puis** : Intégrer dans l'app React Native existante
4. **Enfin** : Déployer et tester

---

## 📞 Ressources

- **Supabase Docs** : <https://supabase.com/docs>
- **Expo Notifications** : <https://docs.expo.dev/push-notifications/overview/>
- **React Navigation** : <https://reactnavigation.org/>
- **Supabase RLS Guide** : <https://supabase.com/docs/guides/auth/row-level-security>

---

## ⚠️ Notes Importantes

- **Backup réguliers** : Exporter DB Supabase chaque semaine
- **Tester notifications** : Sur vrais devices (pas simulateur)
- **RGPD** : Données santé sensibles, politique de confidentialité obligatoire
- **Sécurité** : Jamais exposer clés API côté client
- **Offline** : Prévoir mode hors ligne pour zones rurales

---

**Dernière mise à jour** : 16 Décembre 2024
**Version** : 1.0
**Status** : En développement - Frontend MVP terminé, Backend à implémenter
