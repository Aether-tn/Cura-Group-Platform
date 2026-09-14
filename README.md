# 🏗️ AGI – Frontend

Application de gestion immobilière – Interface client React.

---

## 📦 Prérequis

- Node.js `>= 18.0.0`
- npm `>= 9.0.0` ou yarn `>= 1.22.0`
- Git

---

## 🚀 Installation

```bash
# 1. Cloner le dépôt (si ce n'est pas déjà fait)
git clone git@github.com:votre-org/agi.git
cd agi/agi-frontend

# 2. Installer les dépendances
npm install

# 3. Créer le fichier .env à partir du modèle
cp .env.example .env
# (ou créez .env directement si .env.example n'existe pas)

# 4. Démarrer le serveur de développement
npm run dev
```

L'application est alors accessible sur [http://localhost:5173](http://localhost:5173).

---

## 🔧 Variables d’environnement

Créer un fichier `.env` à la racine du projet avec les variables suivantes :

```env
# API
# Leave empty in development — requests go through the Vite proxy
# (vite.config.ts forwards /api to http://localhost:5173).
# Set this only for production builds.
VITE_API_URL=

# Application
VITE_APP_NAME=AGI - Gestion Immobilière
VITE_APP_VERSION=1.0.0
```

> **Important** : Le fichier `.env` ne doit **jamais** être commité (il est déjà ignoré par `.gitignore`).

---

## 📁 Structure du projet

```
agi-frontend/
├── public/               # Fichiers statiques
│   └── favicon.ico
├── src/
│   ├── api/              # Appels API (Axios)
│   │   ├── client.ts
│   │   └── auth.api.ts
│   ├── assets/           # Images, polices, etc.
│   ├── components/
│   │   ├── ui/           # Composants shadcn/ui
│   │   ├── common/       # Composants réutilisables
│   │   └── layout/       # Layout principal (Navbar, Sidebar)
│   ├── hooks/            # Hooks personnalisés
│   ├── lib/              # Utilitaires (Cloudinary, toast, etc.)
│   ├── pages/            # Pages de l'application
│   │   ├── auth/         # Login, Register
│   │   ├── dashboard/    # Tableaux de bord (gérant, ouvrier)
│   │   ├── clients/      # Liste, formulaire, détail
│   │   ├── contrats/     # Liste, formulaire, détail
│   │   └── interventions/
│   ├── routes/           # Configuration des routes + ProtectedRoute
│   ├── store/            # Zustand stores
│   ├── types/            # Types TypeScript partagés
│   ├── utils/            # Fonctions utilitaires
│   ├── App.tsx
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env
├── .env.example          # Modèle pour les variables d’environnement
├── .eslintrc.json
├── .prettierrc
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

---

## 📜 Scripts npm

| Commande          | Description                              |
| ----------------- | ---------------------------------------- |
| `npm run dev`     | Lance le serveur de développement (Vite) |
| `npm run build`   | Compile l’application pour la production |
| `npm run preview` | Prévisualise la version compilée         |
| `npm run lint`    | Exécute ESLint                           |
| `npm run format`  | Formate le code avec Prettier            |
| `npm run test`    | Lance les tests (Vitest)                 |

### Proxy de développement

En développement, le client HTTP utilise une URL relative (`/api/v1`).
Vite redirige les requêtes `/api/*` vers le backend sur
`http://localhost:5173` — aucune configuration CORS n'est nécessaire
côté backend, et le port n'est jamais codé en dur dans le code applicatif.

En production, définir `VITE_API_URL` vers l'URL absolue de l'API.
---

## 🔐 Git & Workflow

### Branches

- `main` – production, protégée (admin uniquement)
- `develop` – intégration continue (source des features)
- `feature/agi-<numéro>-<description>` – branches de développement

### Convention de commit

Chaque commit doit suivre le format :

```
AGI-<numéro> type(scope): description
```

**Exemple :**

```
AGI-6 feat(frontend): initialize React project with Vite and Tailwind
```

### Processus

1. Se positionner sur `develop` et le mettre à jour :
   ```bash
   git checkout develop
   git pull origin develop
   ```
2. Créer une branche feature :
   ```bash
   git checkout -b feature/agi-6-frontend-init
   ```
3. Commiter régulièrement avec le bon format.
4. Pousser la branche :
   ```bash
   git push -u origin feature/agi-6-frontend-init
   ```
5. Ouvrir une **Pull Request** vers `develop` en utilisant le template fourni.

---

## 🧪 Tests

Les tests sont exécutés avec **Vitest** et **React Testing Library**.

```bash
npm run test          # lance les tests
npm run test:watch    # mode interactif
npm run test:coverage # rapport de couverture
```

---

## 📚 Documentation associée

- [Documentation API (Swagger)](http://localhost:5173/api-docs)
- [Configuration](docs/CONFIG.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Release checklist](docs/RELEASE_CHECKLIST.md)
- Backend : `agi-backend/docs/CONFIG.md`, `agi-backend/docs/DEPLOYMENT.md`

---

## 🚢 Déploiement

Le frontend est déployé sur **Vercel**. Voir
[`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) pour la procédure complète.

L'API backend est déployée séparément sur Render — voir le dépôt
`agi-backend`.

---

## 👥 Équipe

- **Iheb Zenkri** – Chef de projet / Lead Developer

---

## 📄 Licence

Propriétaire – Aether IT. Tous droits réservés.
