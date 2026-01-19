# 🌱 Instructions pour charger les données de test

## 📋 Prérequis

1. Assurez-vous que toutes les tables sont créées (exécutez `db/schema.sql` d'abord)
2. Assurez-vous que la table `article_stock` existe (exécutez `db/add-article-stock-table.sql`)

## 🚀 Méthode 1 : Via phpMyAdmin (Recommandé)

1. Ouvrez phpMyAdmin (http://localhost/phpmyadmin)
2. Sélectionnez la base de données `stock`
3. Cliquez sur l'onglet **SQL** en haut
4. Ouvrez le fichier `db/seed-data.sql` dans un éditeur de texte
5. Copiez tout le contenu
6. Collez-le dans la zone SQL de phpMyAdmin
7. Cliquez sur **Exécuter**

## 🚀 Méthode 2 : Via la ligne de commande MySQL

```bash
mysql -u root -p stock < db/seed-data.sql
```

Ou si vous n'avez pas de mot de passe :

```bash
mysql -u root stock < db/seed-data.sql
```

## 📊 Données incluses

### Catégories (6)
- Pâtisseries
- Viennoiseries
- Pains
- Boissons
- Amuse-gueules
- Général

### Fournisseurs (4)
- Fournisseur Farine Tunis
- Lait & Dérivés SARL
- Sucre & Confiserie
- Fruits & Légumes Express

### Ingrédients (30+)
- Farines (T55, T65, Complète)
- Sucre et édulcorants
- Produits laitiers (lait, beurre, crème)
- Œufs
- Fruits secs (amandes, noisettes, pistaches)
- Chocolat (noir, au lait, blanc)
- Fruits frais
- Épices et arômes
- Levures
- Huiles

### Recettes (14)
**Viennoiseries (4):**
- Croissant au Beurre
- Pain au Chocolat
- Brioche Tressée
- Chausson aux Pommes

**Pâtisseries (6):**
- Tarte aux Fraises
- Éclair au Chocolat
- Millefeuille
- Tarte au Citron Meringuée
- Gâteau au Chocolat
- Macarons (Assortiment)

**Pains (4):**
- Pain de Campagne
- Baguette Tradition
- Pain Complet
- Pain aux Noix

### Stock d'articles
- Stock automatique généré pour chaque recette active
- Quantités réalistes selon le type de produit

## ⚠️ Notes importantes

1. **IDs automatiques** : Les IDs sont générés automatiquement par MySQL
2. **Relations** : Les recettes sont liées aux catégories et ingrédients par leurs noms
3. **Prix** : Les prix sont définis par défaut mais peuvent être ajustés
4. **Stock** : Le stock d'articles est généré avec des quantités aléatoires réalistes

## 🔄 Réinitialiser les données

Si vous voulez réinitialiser complètement :

```sql
-- ATTENTION : Cela supprimera toutes les données existantes !
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE article_stock;
TRUNCATE TABLE recipe_ingredients;
TRUNCATE TABLE recipes;
TRUNCATE TABLE ingredients;
TRUNCATE TABLE suppliers;
TRUNCATE TABLE categories;
SET FOREIGN_KEY_CHECKS = 1;
```

Puis réexécutez `db/seed-data.sql`.

## ✅ Vérification

Après l'exécution, vous devriez voir un message de confirmation avec les comptes :
- Catégories : 6
- Fournisseurs : 4
- Ingrédients : ~30
- Recettes : 14
- Stock d'articles : 14

