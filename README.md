# Projet Spotify API

Un projet permettant d'exploiter l'API Web de Spotify pour accéder aux informations de votre compte, gérer vos titres likés et rechercher des artistes.

## 🎵 Fonctionnalités

- **Informations du compte** : Récupération des détails de votre profil Spotify (nom, email, etc.)
- **Titres likés** : Accès à la liste de vos morceaux favoris avec détails
- **Recherche d'artistes** : Recherche d'artistes sur Spotify avec résultats

## 🚀 Prérequis

- Un compte Spotify (gratuit ou premium)
- Node.js (version 14 ou supérieure) / Python 3.x (selon votre implémentation)
- Un compte développeur Spotify

## 📋 Installation

1. Clonez le dépôt :
```bash
git clone https://github.com/votre-username/spotify-api-project.git
cd spotify-api-project
```

2. Installez les dépendances :
```bash
npm install
# ou
pip install -r requirements.txt
```

3. Créez une application sur le [Dashboard Spotify Developer](https://developer.spotify.com/dashboard)

4. Configurez vos identifiants :
```bash
cp .env.example .env
```

5. Remplissez le fichier `.env` avec vos identifiants :
```env
SPOTIFY_CLIENT_ID=votre_client_id
SPOTIFY_CLIENT_SECRET=votre_client_secret
SPOTIFY_REDIRECT_URI=http://localhost:8888/callback
```

## 🔧 Configuration

### Création de l'application Spotify

1. Accédez au [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Cliquez sur "Create an App"
3. Remplissez les informations requises
4. Ajoutez `http://localhost:8888/callback` dans les Redirect URIs
5. Notez votre Client ID et Client Secret

### Scopes nécessaires

Le projet utilise les scopes suivants :
- `user-read-private` : Accès aux informations du profil
- `user-read-email` : Accès à l'email de l'utilisateur
- `user-library-read` : Accès aux titres likés

## 💻 Utilisation

### Démarrage de l'application

```bash
npm start
# ou
python main.py
```

## 📁 Structure du projet

```
spotify-api-project/
│
├── src/
│   ├── counter.ts              # Gestion des compteurs
│   ├── main.ts                 # Point d'entrée principal
│   ├── script.ts               # Logique principale de l'application
│   ├── style.css               # Styles de l'application
│   └── typescript.svg          # Logo TypeScript
│
├── index.html                  # Page HTML principale
├── package.json                # Dépendances du projet
├── package-lock.json           # Verrouillage des versions
├── tsconfig.json               # Configuration TypeScript
├── .gitignore                  # Fichiers à ignorer par Git
└── README.md

## 🔐 Authentification

Le projet utilise le flux d'authentification OAuth 2.0 de Spotify (Authorization Code Flow). L'utilisateur est redirigé vers Spotify pour autoriser l'application, puis redirigé vers votre application avec un code d'autorisation.

## 📊 Données récupérées

### Profil utilisateur
- Nom d'affichage
- Email
- URL du profil
- Image de profil

### Artistes likés
- Nom
- Artiste
- Liens vers spotify

### Recherche de morceau
- Nom du morceau

## 🛠️ Technologies utilisées

- Spotify Web API
- OAuth 2.0
- TypeScript/Node.js (ou Python selon votre stack)


## Documentations

- [Documentation Spotify Web API](https://developer.spotify.com/documentation/web-api)
- [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)

---

⭐ Si ce projet vous a été utile, n'hésitez pas à lui donner une étoile !
