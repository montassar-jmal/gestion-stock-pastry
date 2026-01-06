# 🥐 Patisserie Dashboard

Un système de gestion complet pour pâtisseries développé avec Next.js, Prisma et MySQL/MariaDB.

## ✨ Fonctionnalités

### 📊 Tableau de Bord
- Vue d'ensemble des statistiques en temps réel
- Alertes intelligentes pour les stocks critiques
- Actions rapides pour les tâches courantes
- Activité récente du système

### 📦 Gestion des Stocks
- Suivi en temps réel des ingrédients
- Alertes automatiques pour les stocks faibles
- Historique complet des mouvements
- Gestion des catégories et fournisseurs

### 👨‍🍳 Gestion des Recettes
- Création et modification de recettes
- Calcul automatique des coûts
- Vérification de disponibilité des ingrédients
- Gestion des portions et temps de préparation

### 🛒 Gestion des Commandes
- Création et suivi des commandes clients
- Gestion des statuts de livraison
- Calcul automatique des totaux
- Historique des commandes

### 👥 Gestion des Clients
- Base de données clients complète
- Historique des commandes par client
- Types de clients (particulier/professionnel)

## 🚀 Installation

### Prérequis
- Node.js 18+ 
- npm ou yarn

### Installation rapide

\`\`\`bash
# Cloner le projet
git clone <repository-url>
cd patisserie-dashboard

# Installer les dépendances et configurer la base de données
chmod +x scripts/setup-database.sh
./scripts/setup-database.sh

# Démarrer le serveur de développement
npm run dev
\`\`\`

### Installation manuelle

\`\`\`bash
# Installer les dépendances
npm install

# Configurer la base de données
npx prisma generate
npx prisma db push
npm run db:seed

# Démarrer l'application
npm run dev
\`\`\`

## 🗄️ Base de Données

Le projet utilise MySQL/MariaDB avec Prisma ORM. Pour la configuration avec XAMPP, consultez le fichier [MYSQL_SETUP.md](./MYSQL_SETUP.md).

### Commandes utiles

\`\`\`bash
# Générer le client Prisma
npm run db:generate

# Appliquer le schéma à la base de données
npm run db:push

# Alimenter la base avec des données de test
npm run db:seed

# Ouvrir l'interface d'administration
npm run db:studio

# Réinitialiser la base de données
npm run db:reset
\`\`\`

## 📁 Structure du Projet

\`\`\`
patisserie-dashboard/
├── app/                    # Pages et API routes Next.js
│   ├── api/               # API endpoints
│   ├── components/        # Composants React
│   └── page.tsx          # Page principale
├── prisma/               # Configuration Prisma
│   ├── schema.prisma     # Schéma de base de données
│   └── seed.ts          # Script de données initiales
├── lib/                  # Utilitaires
├── contexts/            # Contextes React
└── components/ui/       # Composants UI réutilisables
\`\`\`

## 🔧 Configuration

### Variables d'environnement

Créer un fichier `.env` à la racine du projet :

\`\`\`env
# Configuration MySQL pour XAMPP
DATABASE_URL="mysql://root:@localhost:3306/stock"

# Next.js
NEXT_PUBLIC_APP_URL=http://localhost:3000
\`\`\`

**Important:** Assurez-vous d'avoir créé la base de données `stock` dans phpMyAdmin avant de lancer l'application. Voir [MYSQL_SETUP.md](./MYSQL_SETUP.md) pour les instructions détaillées.

## 📊 API Endpoints

### Ingrédients
- `GET /api/ingredients` - Liste tous les ingrédients
- `POST /api/ingredients` - Crée un nouvel ingrédient
- `PUT /api/ingredients/[id]` - Met à jour un ingrédient
- `DELETE /api/ingredients/[id]` - Supprime un ingrédient
- `PATCH /api/ingredients/[id]/stock` - Met à jour le stock

### Recettes
- `GET /api/recipes` - Liste toutes les recettes
- `POST /api/recipes` - Crée une nouvelle recette
- `PUT /api/recipes/[id]` - Met à jour une recette
- `DELETE /api/recipes/[id]` - Supprime une recette

### Commandes
- `GET /api/orders` - Liste toutes les commandes
- `POST /api/orders` - Crée une nouvelle commande
- `PUT /api/orders/[id]` - Met à jour une commande
- `DELETE /api/orders/[id]` - Supprime une commande

### Autres endpoints
- `/api/categories` - Gestion des catégories
- `/api/suppliers` - Gestion des fournisseurs
- `/api/clients` - Gestion des clients
- `/api/stock-movements` - Historique des mouvements
- `/api/alerts` - Système d'alertes

## 🎨 Interface Utilisateur

L'interface utilise :
- **Tailwind CSS** pour le styling
- **Radix UI** pour les composants accessibles
- **Lucide React** pour les icônes
- **shadcn/ui** pour les composants pré-construits

## 🔄 Gestion des États

Le projet utilise React Context avec useReducer pour la gestion globale des états, offrant :
- Synchronisation en temps réel avec l'API
- Gestion optimiste des mises à jour
- Cache local pour les performances

## 🚀 Déploiement

### Vercel (Recommandé)

\`\`\`bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel
\`\`\`

### Docker

\`\`\`dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npx prisma generate
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
\`\`\`

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📝 License

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🆘 Support

Pour toute question ou problème :
- Ouvrir une issue sur GitHub
- Consulter la documentation Prisma : https://prisma.io/docs
- Documentation Next.js : https://nextjs.org/docs

---

**Développé avec ❤️ pour les artisans pâtissiers**
