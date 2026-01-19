# 📦 Guide d'Installation - Pâtisserie Dashboard

## 🚀 Installation Rapide

### 1. Installer les dépendances

\`\`\`bash
npm install
\`\`\`

### 2. Configurer la base de données

\`\`\`bash
# Créer le fichier .env.local (voir section Configuration)
# Importer le schéma MySQL : db/schema.sql (via phpMyAdmin)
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
# Importer le schéma MySQL : db/schema.sql (via phpMyAdmin)
# Démarrer l'application
npm run dev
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

## 📋 Données de Test

Aucune donnée de test n'est générée automatiquement.
Vous pouvez insérer vos données via l'interface ou directement en SQL.

---

## 🔧 Configuration

### Variables d'environnement (`.env.local`)

\`\`\`env
DATABASE_URL="mysql://root:@localhost:3306/stock"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
\`\`\`

---

## 🐛 Résolution de Problèmes

### Erreur "Can't reach database server"

- Vérifiez que MySQL est démarré dans XAMPP
- Vérifiez la valeur de `DATABASE_URL` dans `.env.local`

### Erreur "Database does not exist"

- Créez la base `stock` dans phpMyAdmin
- Importez `db/schema.sql`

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
    echo 'DATABASE_URL="mysql://root:@localhost:3306/stock"' > .env.local
    echo 'NEXT_PUBLIC_APP_URL="http://localhost:3000"' >> .env.local
fi

# Importer le schéma MySQL
echo "🗄️  Importez db/schema.sql dans phpMyAdmin (base stock)"

echo ""
echo "✅ Installation terminée avec succès!"
echo ""
echo "🎉 Pour lancer l'application:"
echo "   npm run dev"
echo ""
echo ""
