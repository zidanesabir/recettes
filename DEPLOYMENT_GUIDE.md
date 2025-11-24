# 🚀 Guide de Déploiement Firebase - Projet Recettes

Ce guide explique comment déployer votre application de recettes sur Firebase avec tous les composants Cloud.

## 📋 Table des Matières

1. [Prérequis](#prérequis)
2. [Installation Firebase CLI](#installation-firebase-cli)
3. [Configuration du Projet](#configuration-du-projet)
4. [Composants Firebase](#composants-firebase)
5. [Déploiement](#déploiement)
6. [Post-Déploiement](#post-déploiement)

---

## 🔧 Prérequis

- Node.js (v18+)
- npm ou yarn
- Un compte Google/Firebase
- Git

## 📦 Installation Firebase CLI

### Installer Firebase Tools globalement

```bash
npm install -g firebase-tools
```

### Se connecter à Firebase

```bash
firebase login
```

Cette commande ouvrira votre navigateur pour vous authentifier.

---

## ⚙️ Configuration du Projet

### 1. Créer un Projet Firebase

1. Allez sur [Firebase Console](https://console.firebase.google.com/)
2. Cliquez sur "Ajouter un projet"
3. Suivez les étapes :
   - Nom du projet : `recettes-app` (ou votre choix)
   - Activez Google Analytics (recommandé)
   - Choisissez votre région

### 2. Initialiser Firebase dans le Projet

```bash
# À la racine du projet
firebase init
```

Sélectionnez les services suivants :
- ✅ Firestore
- ✅ Hosting
- ✅ Storage
- ✅ Emulators (optionnel, pour développement local)

### 3. Configuration des Variables d'Environnement

#### Frontend (`recettes_front/.env`)

Créez le fichier `.env` à partir de `.env.example` :

```bash
cd recettes_front
cp .env.example .env
```

Récupérez vos credentials Firebase :
1. Dans Firebase Console → Paramètres du projet → Général
2. Dans "Vos applications", cliquez sur "Configuration"
3. Copiez les valeurs dans votre fichier `.env`

```env
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=votre-projet.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=votre-projet-id
VITE_FIREBASE_STORAGE_BUCKET=votre-projet.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456:web:abcdef
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
```

### 4. Mettre à jour `.firebaserc`

Modifiez le fichier `.firebaserc` à la racine :

```json
{
  "projects": {
    "default": "votre-projet-id"
  }
}
```

---

## 🎯 Composants Firebase

### 1️⃣ Firebase Hosting (Hébergement Web)

**Justification :** Déploiement rapide et sécurisé avec CDN, HTTPS automatique

#### Configuration

Le fichier `firebase.json` est déjà configuré. Il utilise le dossier `recettes_front/dist` comme source.

#### Build du Frontend

```bash
cd recettes_front
npm install
npm run build
```

### 2️⃣ Cloud Firestore (Base de Données)

**Justification :** Stockage NoSQL en temps réel avec tarification flexible

#### Activer Firestore

1. Firebase Console → Firestore Database → Créer une base de données
2. Choisir le mode : **Production** (avec règles de sécurité)
3. Sélectionner la région la plus proche de vos utilisateurs

#### Déployer les Règles de Sécurité

```bash
firebase deploy --only firestore:rules
```

#### Déployer les Index

```bash
firebase deploy --only firestore:indexes
```

### 3️⃣ Firebase Authentication

**Justification :** Connexion via Email/Google OAuth gratuite pour un grand nombre d'utilisateurs

#### Activer l'Authentification

1. Firebase Console → Authentication → Get Started
2. Activez les méthodes de connexion :
   - **Email/Password** : Activé
   - **Google** : Activé (configurez OAuth)

#### Configuration OAuth Google

1. Dans Authentication → Sign-in method → Google
2. Activez et configurez :
   - Nom public du projet
   - Email d'assistance
   - Domaines autorisés (ajoutez votre domaine)

### 4️⃣ Firebase Config & GitHub Secrets

**Justification :** Configuration sécurisée par environnement, sans coût additionnel

#### Utiliser Firebase Environment Config (Recommandé)

```bash
# Définir une variable d'environnement
firebase functions:config:set someservice.key="THE API KEY"

# Voir toutes les variables
firebase functions:config:get

# Pour le développement local
firebase functions:config:get > .runtimeconfig.json
```

#### Alternative : GitHub Secrets (pour CI/CD)

Si vous utilisez GitHub Actions, ajoutez vos secrets :

1. Allez dans votre repo → Settings → Secrets and variables → Actions
2. Ajoutez chaque variable Firebase comme secret

### 5️⃣ Firebase Storage

**Justification :** Accès sécurisé via règles Auth, coût proportionnel à l'espace utilisé

#### Activer Storage

1. Firebase Console → Storage → Get Started
2. Démarrer en mode **Production**
3. Choisir la région

#### Déployer les Règles Storage

```bash
firebase deploy --only storage
```

#### Structure Recommandée

```
storage/
├── recipes/
│   ├── {recipeId}/
│   │   ├── image1.jpg
│   │   └── image2.jpg
├── avatars/
│   ├── {userId}/
│   │   └── avatar.jpg
└── categories/
    └── {categoryId}/
        └── icon.png
```

### 6️⃣ Firebase Hosting CDN

**Justification :** Distribution mondiale rapide via cache, inclus sans frais supplémentaires dans l'hébergement

Le CDN est automatiquement activé avec Firebase Hosting. Les fichiers statiques sont mis en cache sur des serveurs edge dans le monde entier.

#### Optimisation du Cache

Dans `firebase.json`, les en-têtes de cache sont déjà configurés :

```json
"headers": [
  {
    "source": "**/*.@(jpg|jpeg|gif|png|svg|webp)",
    "headers": [{"key": "Cache-Control", "value": "max-age=31536000"}]
  }
]
```

### 7️⃣ Firebase Analytics & Crashlytics

**Justification :** Suivi des performances et erreurs en temps réel, fonctionnalités principales gratuites

#### Activer Analytics

Analytics est déjà activé si vous l'avez sélectionné lors de la création du projet.

Le code est déjà intégré dans `recettes_front/src/config/firebase.ts`.

#### Crashlytics (optionnel, pour applications mobiles)

Si vous développez une app mobile React Native :

```bash
npm install @react-native-firebase/app @react-native-firebase/crashlytics
```

---

## 🚀 Déploiement

### Déploiement Complet

```bash
# À la racine du projet

# 1. Build le frontend
cd recettes_front
npm run build
cd ..

# 2. Déployer tout
firebase deploy
```

### Déploiement Partiel

```bash
# Déployer uniquement l'hosting
firebase deploy --only hosting

# Déployer uniquement Firestore
firebase deploy --only firestore

# Déployer uniquement Storage
firebase deploy --only storage

# Déployer plusieurs services
firebase deploy --only hosting,firestore,storage
```

### Vérification du Déploiement

Après le déploiement, Firebase affichera les URLs :

```
✔ Deploy complete!

Project Console: https://console.firebase.google.com/project/votre-projet-id/overview
Hosting URL: https://votre-projet-id.web.app
```

---

## ✅ Post-Déploiement

### 1. Tester l'Application

Visitez votre URL de hosting et testez :
- ✅ Inscription/Connexion
- ✅ Upload d'images
- ✅ Création de recettes
- ✅ Recherche et filtres

### 2. Configurer un Domaine Personnalisé (Optionnel)

```bash
firebase hosting:channel:deploy production --only hosting
```

Dans Firebase Console → Hosting :
1. Cliquez sur "Ajouter un domaine personnalisé"
2. Suivez les instructions pour configurer les DNS

### 3. Monitorer les Performances

Dans Firebase Console :
- **Analytics** : Voir les statistiques d'utilisation
- **Performance** : Temps de chargement et métriques
- **Crashlytics** : Erreurs et crashes

### 4. Configurer les Sauvegardes Firestore

```bash
# Créer une sauvegarde manuelle
gcloud firestore export gs://[BUCKET_NAME]

# Planifier des sauvegardes automatiques (Cloud Scheduler)
```

### 5. Optimisations de Production

#### Activer la Compression

Firebase Hosting gère automatiquement la compression gzip/brotli.

#### Configurer les Budgets de Performance

Dans `vite.config.ts` :

```typescript
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'firebase-vendor': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
        },
      },
    },
  },
});
```

---

## 🧪 Développement Local avec Émulateurs

### Installer les Émulateurs

```bash
firebase init emulators
```

Sélectionnez :
- Authentication
- Firestore
- Storage
- Hosting (optionnel)

### Démarrer les Émulateurs

```bash
firebase emulators:start
```

### Utiliser les Émulateurs

Dans `recettes_front/.env` :

```env
VITE_USE_FIREBASE_EMULATORS=true
```

Les émulateurs seront disponibles sur :
- Auth: http://localhost:9099
- Firestore: http://localhost:8080
- Storage: http://localhost:9199
- Hosting: http://localhost:5000

---

## 📊 Tarification Estimée

### Spark Plan (Gratuit)

- ✅ Hosting : 10 GB stockage, 360 MB/jour transfert
- ✅ Firestore : 1 GB stockage, 50K lectures/jour, 20K écritures/jour
- ✅ Authentication : Illimité
- ✅ Storage : 5 GB stockage, 1 GB/jour transfert
- ✅ Analytics : Gratuit

### Blaze Plan (Pay as you go)

Au-delà des limites gratuites, tarification à l'usage :
- Firestore : ~$0.18/100K lectures
- Storage : ~$0.026/GB/mois
- Hosting : ~$0.15/GB transfert

---

## 🔒 Sécurité

### Bonnes Pratiques

1. **Règles Firestore/Storage** : Toujours valider en production
2. **Variables sensibles** : Ne jamais commiter `.env`
3. **Authentification** : Activer MFA pour les admins
4. **CORS** : Configurer les domaines autorisés

### Vérifier les Règles

```bash
firebase deploy --only firestore:rules --debug
firebase deploy --only storage:rules --debug
```

---

## 🆘 Dépannage

### Problème de Build

```bash
# Nettoyer le cache
cd recettes_front
rm -rf node_modules dist
npm install
npm run build
```

### Erreur d'Authentification

Vérifiez que les domaines sont autorisés dans Firebase Console → Authentication → Settings → Authorized domains

### Erreur de Règles Firestore

Testez vos règles dans l'onglet "Rules Playground" de Firebase Console.

---

## 📚 Ressources

- [Documentation Firebase](https://firebase.google.com/docs)
- [Firebase CLI Reference](https://firebase.google.com/docs/cli)
- [Firestore Rules Guide](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Hosting Guide](https://firebase.google.com/docs/hosting)

---

## 🎉 Félicitations !

Votre application de recettes est maintenant déployée sur Firebase avec tous les composants Cloud ! 🚀🔥

Pour toute question, consultez la documentation ou ouvrez une issue sur GitHub.
