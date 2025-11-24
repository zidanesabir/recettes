# 🏗️ Architecture Firebase - Projet Recettes

## Vue d'ensemble

Cette application utilise 7 composants Firebase pour une infrastructure Cloud complète et scalable.

## 📊 Schéma d'Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    UTILISATEURS                              │
│              (Web, Mobile, Tablette)                         │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────┐
│  🌐 FIREBASE HOSTING + CDN                                  │
│  - Distribution mondiale                                     │
│  - HTTPS automatique                                         │
│  - Cache edge servers                                        │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────┐
│  ⚛️  APPLICATION REACT (Vite + TypeScript)                 │
│  - Interface utilisateur                                     │
│  - Routing (React Router)                                    │
│  - State Management                                          │
└──────────────────┬──────────────────────────────────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
        ▼                     ▼
┌──────────────┐    ┌──────────────────┐
│ 🔐 AUTH      │    │ 📊 ANALYTICS     │
│ Firebase     │    │ + PERFORMANCE    │
│ Auth         │    │                  │
└──────┬───────┘    └──────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────┐
│  🔥 CLOUD FIRESTORE (Base de Données NoSQL)                │
│                                                              │
│  Collections:                                                │
│  ├── users/           (Profils utilisateurs)               │
│  ├── recipes/         (Recettes)                           │
│  ├── categories/      (Catégories)                         │
│  ├── comments/        (Commentaires)                       │
│  └── notifications/   (Notifications)                      │
└─────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────┐
│  🗄️  FIREBASE STORAGE (Stockage Fichiers)                  │
│                                                              │
│  Structure:                                                  │
│  ├── recipes/{id}/    (Images de recettes)                 │
│  ├── avatars/{uid}/   (Photos de profil)                   │
│  └── categories/      (Icônes catégories)                  │
└─────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────┐
│  🔐 FIREBASE CONFIG & SECRETS                               │
│  - Variables d'environnement sécurisées                     │
│  - Configuration par environnement                           │
└─────────────────────────────────────────────────────────────┘
```

## 📦 Composants Détaillés

### 1. Firebase Hosting + CDN

**Rôle**: Héberger le frontend React et distribuer via CDN

**Avantages**:
- ✅ Déploiement en une commande
- ✅ HTTPS automatique (SSL gratuit)
- ✅ CDN mondial (cache edge)
- ✅ Rollback facile
- ✅ Preview channels pour tests

**Fichiers de configuration**:
- `firebase.json` - Configuration hosting
- `recettes_front/dist/` - Fichiers buildés

### 2. Cloud Firestore

**Rôle**: Base de données NoSQL temps réel

**Structure des Collections**:

```javascript
users/
  {userId}
    - email: string
    - displayName: string
    - photoURL: string
    - bio: string
    - favoriteRecipes: array
    - createdAt: timestamp
    - updatedAt: timestamp

recipes/
  {recipeId}
    - title: string
    - description: string
    - ingredients: array
    - instructions: array
    - cookingTime: number
    - difficulty: string
    - servings: number
    - category: string
    - imageUrl: string
    - userId: string
    - userName: string
    - likes: number
    - comments: number
    - createdAt: timestamp
    - updatedAt: timestamp

categories/
  {categoryId}
    - name: string
    - icon: string
    - description: string

comments/
  {commentId}
    - recipeId: string
    - userId: string
    - userName: string
    - userPhoto: string
    - text: string
    - createdAt: timestamp

notifications/
  {notificationId}
    - userId: string
    - type: string
    - message: string
    - isRead: boolean
    - createdAt: timestamp
```

**Index Composites**:
- `recipes`: userId + createdAt
- `recipes`: category + createdAt
- `comments`: recipeId + createdAt
- `notifications`: userId + isRead + createdAt

### 3. Firebase Authentication

**Rôle**: Authentification et gestion des utilisateurs

**Méthodes activées**:
- ✅ Email/Password
- ✅ Google OAuth

**Sécurité**:
- Token JWT automatique
- Refresh token
- Session management
- Password reset via email

**Fichiers**:
- `recettes_front/src/services/authService.ts`
- `recettes_front/src/config/firebase.ts`

### 4. Firebase Storage

**Rôle**: Stockage des fichiers (images)

**Structure**:
```
storage/
├── recipes/
│   ├── {recipeId}/
│   │   └── {timestamp}_random.jpg
├── avatars/
│   ├── {userId}/
│   │   └── avatar.jpg
└── categories/
    └── {categoryId}/
        └── icon.png
```

**Règles de sécurité**:
- Images recettes: lecture publique, écriture authentifiée
- Avatars: lecture publique, écriture propriétaire uniquement
- Max 5 MB par fichier
- Types autorisés: JPG, PNG, WebP, GIF

### 5. Firebase Config & Secrets

**Rôle**: Gestion des variables d'environnement

**Variables Frontend** (`.env`):
```env
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
VITE_FIREBASE_MEASUREMENT_ID
```

### 6. Firebase Analytics

**Rôle**: Suivi des performances et comportement utilisateur

**Métriques collectées**:
- Pages vues
- Actions utilisateur
- Temps de session
- Taux de conversion
- Erreurs JavaScript

**Intégration**:
- Automatique avec le SDK
- Dashboard Firebase Console
- Rapports personnalisés

### 7. Firebase Performance Monitoring

**Rôle**: Surveillance des performances

**Métriques**:
- Temps de chargement des pages
- Requêtes réseau
- Temps de réponse API
- Erreurs et crashs

## 🔐 Sécurité

### Règles Firestore (firestore.rules)

```javascript
// Lecture publique, écriture authentifiée
match /recipes/{recipeId} {
  allow read: if true;
  allow create: if isAuthenticated() && isOwner();
  allow update, delete: if isAuthenticated() && isOwner();
}

// Lecture privée
match /notifications/{notificationId} {
  allow read, write: if isAuthenticated() && isOwner();
}
```

### Règles Storage (storage.rules)

```javascript
match /recipes/{recipeId}/{filename} {
  allow read: if true;
  allow write: if isAuthenticated() 
               && isImageFile() 
               && isValidSize();
}
```

## 🚀 Flux de Données

### Création d'une Recette

1. Utilisateur upload image → Firebase Storage
2. Récupération URL de l'image
3. Création document Firestore avec URL
4. Mise à jour temps réel UI
5. Analytics: event "recipe_created"

### Authentification

1. Login → Firebase Auth
2. Récupération token JWT
3. Token stocké localement
4. Token envoyé dans headers requêtes
5. Validation côté Firestore Rules

## 📈 Performance

### Optimisations

**Frontend**:
- Code splitting par routes
- Lazy loading composants
- Image optimization (WebP)
- Bundle analysis

**Firestore**:
- Index composites pour queries complexes
- Pagination (12 recettes/page)
- Cache local activé

**Storage**:
- Compression images avant upload
- Max 1200px largeur
- Qualité 80%

**Hosting**:
- Cache-Control headers
- Gzip/Brotli compression
- CDN edge caching

## 💰 Coûts Estimés

### Spark Plan (Gratuit)
- Hosting: 10 GB stockage, 360 MB/jour
- Firestore: 1 GB, 50K lectures, 20K écritures/jour
- Auth: Illimité
- Storage: 5 GB, 1 GB/jour transfert

### Projection (1000 utilisateurs/mois)
- Lectures Firestore: ~30K/jour ✅ Gratuit
- Écritures: ~5K/jour ✅ Gratuit
- Storage: ~2 GB ✅ Gratuit
- Hosting: ~500 MB/jour ✅ Gratuit

**Total estimé: 0 €/mois**

## 🛠️ Commandes Utiles

```bash
# Déployer tout
firebase deploy

# Déployer hosting uniquement
firebase deploy --only hosting

# Déployer règles Firestore
firebase deploy --only firestore:rules

# Déployer règles Storage
firebase deploy --only storage

# Lancer émulateurs locaux
firebase emulators:start

# Voir les logs
firebase functions:log
```

## 📚 Services Utilisés

| Service | Fichier Config | Documentation |
|---------|---------------|---------------|
| Hosting | firebase.json | [Docs](https://firebase.google.com/docs/hosting) |
| Firestore | firestore.rules | [Docs](https://firebase.google.com/docs/firestore) |
| Auth | firebase.ts | [Docs](https://firebase.google.com/docs/auth) |
| Storage | storage.rules | [Docs](https://firebase.google.com/docs/storage) |
| Analytics | firebase.ts | [Docs](https://firebase.google.com/docs/analytics) |

## 🎯 Prochaines Étapes

- [ ] Configurer Cloud Functions pour notifications
- [ ] Ajouter Firebase Cloud Messaging (push)
- [ ] Implémenter Firebase Remote Config
- [ ] Activer Firebase App Check (sécurité)
- [ ] Configurer CI/CD avec GitHub Actions
