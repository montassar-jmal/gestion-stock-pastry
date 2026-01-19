# 🔧 Migration : Créer la table article_stock

## ⚠️ Important

Vous devez exécuter cette migration SQL pour créer la table `article_stock` qui gère le stock des articles (produits finis).

## 📋 Instructions

### Méthode 1 : Via phpMyAdmin (Recommandé)

1. Ouvrez phpMyAdmin (http://localhost/phpmyadmin)
2. Sélectionnez la base de données `stock`
3. Cliquez sur l'onglet **SQL** en haut
4. Copiez et collez le code suivant :

```sql
-- Créer la table pour gérer le stock d'articles (produits finis)
CREATE TABLE IF NOT EXISTS article_stock (
  id INT AUTO_INCREMENT PRIMARY KEY,
  recipeId INT NOT NULL UNIQUE,
  stockPieces INT NOT NULL DEFAULT 0,
  minStock INT NOT NULL DEFAULT 0,
  maxStock INT NOT NULL DEFAULT 100,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_article_stock_recipe FOREIGN KEY (recipeId) REFERENCES recipes(id) ON DELETE CASCADE
);

-- Créer un index pour améliorer les performances
CREATE INDEX idx_article_stock_recipe ON article_stock(recipeId);
```

5. Cliquez sur **Exécuter**

### Méthode 2 : Via la ligne de commande MySQL

```bash
mysql -u root -p stock < db/add-article-stock-table.sql
```

Ou si vous n'avez pas de mot de passe :

```bash
mysql -u root stock < db/add-article-stock-table.sql
```

## ✅ Vérification

Pour vérifier que la table a été créée, exécutez cette requête dans phpMyAdmin :

```sql
SHOW TABLES LIKE 'article_stock';
DESCRIBE article_stock;
```

## 📝 Fonctionnalités

Après cette migration, vous pourrez :

1. **Gérer le stock manuellement** : Ajouter, retirer ou définir le nombre de pièces pour chaque article
2. **Voir la marge** : Calcul automatique de la marge entre le coût de préparation (basé sur les ingrédients) et le prix de vente
3. **Suivre les ventes** : Le stock sera automatiquement réduit lors des ventes (à implémenter dans les commandes)

## 🎯 Calcul de la marge

La marge est calculée automatiquement pour chaque article :
- **Coût de préparation** : Somme des coûts des ingrédients utilisés dans la recette
- **Prix de vente** : Prix défini dans la recette
- **Marge** : `((Prix - Coût) / Prix) × 100`

