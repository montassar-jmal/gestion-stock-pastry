# 📦 Guide d'Installation - Pâtisserie Dashboard

## 🚀 Installation Rapide

### 1. Installer les dépendances

\`\`\`bash
npm install
\`\`\`

### 2. Configurer la base de données

\`\`\`bash
# Générer le client Prisma
npm run db:generate

# Créer la base de données
npm run db:push

# Remplir avec des données de test
npm run db:seed
\`\`\`

### 3. Lancer l'application

\`\`\`bash
npm run dev
\`\`\`

Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

---

## 📚 Commandes Utiles

### Base de données

\`\`\`bash
# Générer le client Prisma après modification du schéma
npm run db:generate

# Pousser les changements du schéma vers la DB
npm run db:push

# Remplir la base de données avec des données de test
npm run db:seed

# Ouvrir Prisma Studio (interface graphique)
npm run db:studio

# Réinitialiser complètement la base de données
npm run db:reset
\`\`\`

### Développement

\`\`\`bash
# Lancer le serveur de développement
npm run dev

# Builder pour la production
npm run build

# Lancer la version production
npm start

# Vérifier le code
npm run lint
\`\`\`

---

## 🗄️ Structure de la Base de Données

### Tables principales :

- **categories** - Catégories d'ingrédients/recettes
- **suppliers** - Fournisseurs
- **ingredients** - Ingrédients avec stock
- **recipes** - Recettes avec ingrédients
- **recipe_ingredients** - Relations recettes ↔ ingrédients
- **clients** - Clients
- **orders** - Commandes
- **order_items** - Articles de commande
- **stock_movements** - Mouvements de stock
- **alerts** - Alertes et notifications

---

## 📋 Données de Test Créées

Après `npm run db:seed`, vous aurez :

### ✅ 4 Catégories
- Farines
- Produits laitiers
- Sucres
- Chocolat

### ✅ 4 Fournisseurs
- Minoterie Dupont
- Laiterie Martin
- Sucrerie Centrale
- Chocolaterie Valrhona

### ✅ 6 Ingrédients
- Farine T55 (50kg)
- Beurre doux (15kg)
- Sucre blanc (25kg)
- Chocolat noir 70% (8kg)
- Œufs frais (120 pièces)
- Lait entier (18L)

### ✅ 3 Recettes
- Croissant au beurre
- Pain au chocolat
- Gâteau au chocolat

### ✅ 3 Clients
- Marie Dubois
- Restaurant Le Bon Goût
- Pierre Martin

### ✅ 2 Commandes
- CMD-00001 (Marie Dubois)
- CMD-00002 (Restaurant Le Bon Goût)

### ✅ 3 Mouvements de stock
- Entrée de farine
- Sortie de farine (production)
- Entrée de beurre

### ✅ 3 Alertes
- Stock faible de chocolat
- Nouvelle commande
- Date d'expiration proche

---

## 🔧 Configuration

### Variables d'environnement (`.env.local`)

\`\`\`env
DATABASE_URL="file:./dev.db"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
\`\`\`

---

## 🐛 Résolution de Problèmes

### Erreur "Can't reach database server"

\`\`\`bash
# Réinitialiser la base de données
npm run db:reset
\`\`\`

### Erreur Prisma Client

\`\`\`bash
# Régénérer le client
npm run db:generate
\`\`\`

### Base de données corrompue

\`\`\`bash
# Supprimer et recréer
rm prisma/dev.db
npm run db:push
npm run db:seed
\`\`\`

---

## 🎨 Fonctionnalités

✅ Gestion des ingrédients avec stock
✅ Gestion des recettes avec coûts
✅ Gestion des commandes clients
✅ Suivi des mouvements de stock
✅ Système d'alertes et notifications
✅ Calcul automatique des coûts
✅ Interface responsive
✅ Thème moderne avec Tailwind CSS

---

## 📞 Support

Pour toute question, ouvrez un ticket dans le repository.

**Bon développement ! 🎉**
\`\`\`

```shellscript file="scripts/setup.sh"
#!/bin/bash

echo "🚀 Installation du Dashboard Pâtisserie"
echo ""

# Vérifier si Node.js est installé
if ! command -v node &> /dev/null; then
    echo "❌ Node.js n'est pas installé. Installez Node.js 18+ d'abord."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo ""

# Installer les dépendances
echo "📦 Installation des dépendances..."
npm install

# Vérifier si le fichier .env.local existe
if [ ! -f .env.local ]; then
    echo "📝 Création du fichier .env.local..."
    echo 'DATABASE_URL="file:./dev.db"' > .env.local
    echo 'NEXT_PUBLIC_APP_URL="http://localhost:3000"' >> .env.local
fi

# Générer le client Prisma
echo "🔨 Génération du client Prisma..."
npm run db:generate

# Créer la base de données
echo "🗄️  Création de la base de données..."
npm run db:push

# Remplir avec des données de test
echo "🌱 Ajout des données de test..."
npm run db:seed

echo ""
echo "✅ Installation terminée avec succès!"
echo ""
echo "🎉 Pour lancer l'application:"
echo "   npm run dev"
echo ""
echo "📊 Pour ouvrir Prisma Studio:"
echo "   npm run db:studio"
echo ""
