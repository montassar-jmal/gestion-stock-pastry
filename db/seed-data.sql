-- Script de chargement de données réelles pour la boulangerie/pâtisserie
-- Exécutez ce script après avoir créé les tables

-- 1. Catégories
INSERT INTO categories (name, description, color) VALUES
('Pâtisseries', 'Gâteaux, tartes, desserts', '#FF6B6B'),
('Viennoiseries', 'Croissants, pains au chocolat, brioches', '#4ECDC4'),
('Pains', 'Pains traditionnels et spéciaux', '#FFE66D'),
('Boissons', 'Jus, café, thé', '#95E1D3'),
('Amuse-gueules', 'Petits snacks et apéritifs', '#F38181'),
('Général', 'Catégorie par défaut', '#000000')
ON DUPLICATE KEY UPDATE name=name;

-- 2. Fournisseurs
INSERT INTO suppliers (name, contact, phone, email, address) VALUES
('Fournisseur Farine Tunis', 'Ahmed Ben Ali', '71234567', 'ahmed@farine.tn', 'Avenue Habib Bourguiba, Tunis'),
('Lait & Dérivés SARL', 'Fatma Trabelsi', '71234568', 'contact@lait.tn', 'Zone Industrielle, Sfax'),
('Sucre & Confiserie', 'Mohamed Khelifi', '71234569', 'info@sucrerie.tn', 'Route de Gabès, Sfax'),
('Fruits & Légumes Express', 'Salma Ammar', '71234570', 'salma@fruits.tn', 'Marché Central, Tunis')
ON DUPLICATE KEY UPDATE name=name;

-- 3. Ingrédients avec stock
INSERT INTO ingredients (name, categoryId, quantity, unit, unitCost, minStock, maxStock, supplierId, status) VALUES
-- Farines
('Farine T55', 6, 500, 'kg', 1.20, 100, 1000, 1, 'ok'),
('Farine T65', 6, 300, 'kg', 1.25, 50, 500, 1, 'ok'),
('Farine Complète', 6, 200, 'kg', 1.50, 50, 400, 1, 'ok'),
-- Sucre et édulcorants
('Sucre Blanc', 6, 200, 'kg', 1.80, 50, 300, 3, 'ok'),
('Sucre Roux', 6, 100, 'kg', 2.00, 20, 200, 3, 'ok'),
('Miel', 6, 50, 'kg', 25.00, 10, 100, 3, 'ok'),
-- Produits laitiers
('Lait Entier', 6, 200, 'L', 1.50, 50, 300, 2, 'ok'),
('Beurre', 6, 100, 'kg', 12.00, 20, 150, 2, 'ok'),
('Crème Fraîche', 6, 80, 'L', 8.00, 15, 120, 2, 'ok'),
('Fromage Blanc', 6, 60, 'kg', 6.00, 10, 100, 2, 'ok'),
-- Œufs
('Œufs (douzaine)', 6, 100, 'pièce', 2.50, 20, 200, 2, 'ok'),
-- Fruits secs et noix
('Amandes', 6, 50, 'kg', 35.00, 10, 100, 4, 'ok'),
('Noisettes', 6, 30, 'kg', 40.00, 5, 60, 4, 'ok'),
('Noix', 6, 25, 'kg', 30.00, 5, 50, 4, 'ok'),
('Pistaches', 6, 20, 'kg', 50.00, 5, 40, 4, 'ok'),
-- Chocolat
('Chocolat Noir 70%', 6, 80, 'kg', 25.00, 15, 150, 3, 'ok'),
('Chocolat au Lait', 6, 60, 'kg', 22.00, 10, 120, 3, 'ok'),
('Chocolat Blanc', 6, 40, 'kg', 20.00, 10, 80, 3, 'ok'),
-- Fruits
('Fraise', 6, 30, 'kg', 8.00, 5, 50, 4, 'ok'),
('Framboise', 6, 20, 'kg', 12.00, 3, 40, 4, 'ok'),
('Citron', 6, 50, 'kg', 3.00, 10, 100, 4, 'ok'),
-- Épices et arômes
('Vanille (gousse)', 6, 100, 'pièce', 2.00, 20, 200, 3, 'ok'),
('Cannelle', 6, 5, 'kg', 45.00, 1, 10, 3, 'ok'),
('Extrait de Vanille', 6, 10, 'L', 50.00, 2, 20, 3, 'ok'),
-- Levures et poudres
('Levure Fraîche', 6, 20, 'kg', 8.00, 5, 40, 1, 'ok'),
('Levure Chimique', 6, 10, 'kg', 6.00, 2, 20, 3, 'ok'),
('Bicarbonate de Soude', 6, 5, 'kg', 4.00, 1, 10, 3, 'ok'),
-- Huiles et graisses
('Huile de Tournesol', 6, 100, 'L', 3.50, 20, 200, 1, 'ok'),
('Huile d''Olive', 6, 50, 'L', 15.00, 10, 100, 1, 'ok'),
-- Stock faible (pour tester les alertes)
('Sel Fin', 6, 8, 'kg', 0.50, 10, 50, 1, 'low'),
('Poivre Noir', 6, 2, 'kg', 12.00, 5, 20, 3, 'low'),
-- Stock critique
('Cardamome', 6, 0.5, 'kg', 60.00, 1, 5, 3, 'critical'),
('Safran', 6, 0.1, 'kg', 200.00, 0.2, 1, 3, 'critical')
ON DUPLICATE KEY UPDATE name=name;

-- 4. Recettes avec leurs ingrédients
-- Note: Les IDs de catégories et ingrédients peuvent varier, ajustez selon votre base

-- Croissants (Viennoiseries)
INSERT INTO recipes (name, description, preparationTime, servings, cost, price, status, categoryId, imageUrl) VALUES
('Croissant au Beurre', 'Croissant traditionnel au beurre, croustillant et feuilleté', 180, 12, 0, 2.50, 'active', 2, NULL),
('Pain au Chocolat', 'Viennoiserie au chocolat, parfaite pour le petit-déjeuner', 180, 12, 0, 2.80, 'active', 2, NULL),
('Brioche Tressée', 'Brioche moelleuse tressée, idéale pour le goûter', 120, 8, 0, 3.00, 'active', 2, NULL),
('Chausson aux Pommes', 'Chausson feuilleté garni de compote de pommes', 150, 10, 0, 2.50, 'active', 2, NULL);

-- Pâtisseries
INSERT INTO recipes (name, description, preparationTime, servings, cost, price, status, categoryId, imageUrl) VALUES
('Tarte aux Fraises', 'Tarte aux fraises fraîches sur crème pâtissière', 90, 8, 0, 15.00, 'active', 1, NULL),
('Éclair au Chocolat', 'Éclair garni de crème pâtissière et nappé de chocolat', 60, 12, 0, 3.50, 'active', 1, NULL),
('Millefeuille', 'Pâtisserie feuilletée avec crème pâtissière et glaçage', 120, 8, 0, 12.00, 'active', 1, NULL),
('Tarte au Citron Meringuée', 'Tarte au citron avec meringue italienne', 90, 8, 0, 14.00, 'active', 1, NULL),
('Gâteau au Chocolat', 'Gâteau moelleux au chocolat noir 70%', 60, 10, 0, 18.00, 'active', 1, NULL),
('Macarons (Assortiment)', 'Macarons aux saveurs variées (vanille, chocolat, framboise)', 120, 24, 0, 25.00, 'active', 1, NULL);

-- Pains
INSERT INTO recipes (name, description, preparationTime, servings, cost, price, status, categoryId, imageUrl) VALUES
('Pain de Campagne', 'Pain traditionnel au levain, croûte dorée', 240, 1, 0, 2.00, 'active', 3, NULL),
('Baguette Tradition', 'Baguette croustillante à l''ancienne', 180, 1, 0, 1.50, 'active', 3, NULL),
('Pain Complet', 'Pain aux céréales complètes, riche en fibres', 240, 1, 0, 2.50, 'active', 3, NULL),
('Pain aux Noix', 'Pain aux noix et miel, moelleux et parfumé', 200, 1, 0, 3.50, 'active', 3, NULL);

-- Récupérer les IDs des recettes créées (nécessite d'ajuster selon votre base)
-- Pour les ingrédients des recettes, nous utiliserons des IDs relatifs

-- Ingrédients pour Croissant au Beurre (ID recette = dernier ID inséré - 3)
-- Note: Dans un vrai script, vous devriez récupérer les IDs réels avec des sous-requêtes

-- Exemple pour Croissant au Beurre (ajustez les IDs selon votre base)
-- INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity) VALUES
-- (1, 1, 0.5),  -- Farine T55: 500g
-- (1, 8, 0.25),  -- Beurre: 250g
-- (1, 11, 0.5),  -- Œufs: 0.5 douzaine
-- (1, 7, 0.125), -- Lait: 125ml
-- (1, 25, 0.01); -- Levure Fraîche: 10g

-- Récupérer les IDs des recettes créées
SET @cat_viennoiseries = (SELECT id FROM categories WHERE name = 'Viennoiseries' LIMIT 1);
SET @cat_patisseries = (SELECT id FROM categories WHERE name = 'Pâtisseries' LIMIT 1);
SET @cat_pains = (SELECT id FROM categories WHERE name = 'Pains' LIMIT 1);
SET @cat_general = (SELECT id FROM categories WHERE name = 'Général' LIMIT 1);

SET @croissant_id = (SELECT id FROM recipes WHERE name = 'Croissant au Beurre' LIMIT 1);
SET @pain_choc_id = (SELECT id FROM recipes WHERE name = 'Pain au Chocolat' LIMIT 1);
SET @brioche_id = (SELECT id FROM recipes WHERE name = 'Brioche Tressée' LIMIT 1);
SET @chausson_id = (SELECT id FROM recipes WHERE name = 'Chausson aux Pommes' LIMIT 1);
SET @tarte_fraise_id = (SELECT id FROM recipes WHERE name = 'Tarte aux Fraises' LIMIT 1);
SET @eclair_id = (SELECT id FROM recipes WHERE name = 'Éclair au Chocolat' LIMIT 1);
SET @millefeuille_id = (SELECT id FROM recipes WHERE name = 'Millefeuille' LIMIT 1);
SET @tarte_citron_id = (SELECT id FROM recipes WHERE name = 'Tarte au Citron Meringuée' LIMIT 1);
SET @gateau_choc_id = (SELECT id FROM recipes WHERE name = 'Gâteau au Chocolat' LIMIT 1);
SET @macarons_id = (SELECT id FROM recipes WHERE name = 'Macarons (Assortiment)' LIMIT 1);
SET @pain_campagne_id = (SELECT id FROM recipes WHERE name = 'Pain de Campagne' LIMIT 1);
SET @baguette_id = (SELECT id FROM recipes WHERE name = 'Baguette Tradition' LIMIT 1);
SET @pain_complet_id = (SELECT id FROM recipes WHERE name = 'Pain Complet' LIMIT 1);
SET @pain_noix_id = (SELECT id FROM recipes WHERE name = 'Pain aux Noix' LIMIT 1);

-- Ingrédients pour Croissant au Beurre
INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity)
SELECT @croissant_id, id, 0.5 FROM ingredients WHERE name = 'Farine T55'
UNION ALL SELECT @croissant_id, id, 0.25 FROM ingredients WHERE name = 'Beurre'
UNION ALL SELECT @croissant_id, id, 0.5 FROM ingredients WHERE name = 'Œufs (douzaine)'
UNION ALL SELECT @croissant_id, id, 0.125 FROM ingredients WHERE name = 'Lait Entier'
UNION ALL SELECT @croissant_id, id, 0.01 FROM ingredients WHERE name = 'Levure Fraîche'
UNION ALL SELECT @croissant_id, id, 0.01 FROM ingredients WHERE name = 'Sel Fin';

-- Ingrédients pour Pain au Chocolat
INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity)
SELECT @pain_choc_id, id, 0.5 FROM ingredients WHERE name = 'Farine T55'
UNION ALL SELECT @pain_choc_id, id, 0.25 FROM ingredients WHERE name = 'Beurre'
UNION ALL SELECT @pain_choc_id, id, 0.2 FROM ingredients WHERE name = 'Chocolat au Lait'
UNION ALL SELECT @pain_choc_id, id, 0.5 FROM ingredients WHERE name = 'Œufs (douzaine)'
UNION ALL SELECT @pain_choc_id, id, 0.125 FROM ingredients WHERE name = 'Lait Entier'
UNION ALL SELECT @pain_choc_id, id, 0.01 FROM ingredients WHERE name = 'Levure Fraîche'
ON DUPLICATE KEY UPDATE quantity = quantity;

-- Ingrédients pour Brioche Tressée
INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity)
SELECT @brioche_id, id, 0.4 FROM ingredients WHERE name = 'Farine T55'
UNION ALL SELECT @brioche_id, id, 0.15 FROM ingredients WHERE name = 'Beurre'
UNION ALL SELECT @brioche_id, id, 0.3 FROM ingredients WHERE name = 'Œufs (douzaine)'
UNION ALL SELECT @brioche_id, id, 0.1 FROM ingredients WHERE name = 'Lait Entier'
UNION ALL SELECT @brioche_id, id, 0.02 FROM ingredients WHERE name = 'Sucre Blanc'
UNION ALL SELECT @brioche_id, id, 0.01 FROM ingredients WHERE name = 'Levure Fraîche'
ON DUPLICATE KEY UPDATE quantity = quantity;

-- Ingrédients pour Tarte aux Fraises
INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity)
SELECT @tarte_fraise_id, id, 0.3 FROM ingredients WHERE name = 'Farine T55'
UNION ALL SELECT @tarte_fraise_id, id, 0.15 FROM ingredients WHERE name = 'Beurre'
UNION ALL SELECT @tarte_fraise_id, id, 0.5 FROM ingredients WHERE name = 'Œufs (douzaine)'
UNION ALL SELECT @tarte_fraise_id, id, 0.2 FROM ingredients WHERE name = 'Crème Fraîche'
UNION ALL SELECT @tarte_fraise_id, id, 0.05 FROM ingredients WHERE name = 'Sucre Blanc'
UNION ALL SELECT @tarte_fraise_id, id, 1.5 FROM ingredients WHERE name = 'Fraise'
ON DUPLICATE KEY UPDATE quantity = quantity;

-- Ingrédients pour Éclair au Chocolat
INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity)
SELECT @eclair_id, id, 0.25 FROM ingredients WHERE name = 'Farine T55'
UNION ALL SELECT @eclair_id, id, 0.1 FROM ingredients WHERE name = 'Beurre'
UNION ALL SELECT @eclair_id, id, 0.3 FROM ingredients WHERE name = 'Œufs (douzaine)'
UNION ALL SELECT @eclair_id, id, 0.15 FROM ingredients WHERE name = 'Crème Fraîche'
UNION ALL SELECT @eclair_id, id, 0.03 FROM ingredients WHERE name = 'Sucre Blanc'
UNION ALL SELECT @eclair_id, id, 0.15 FROM ingredients WHERE name = 'Chocolat Noir 70%'
ON DUPLICATE KEY UPDATE quantity = quantity;

-- Ingrédients pour Gâteau au Chocolat
INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity)
SELECT @gateau_choc_id, id, 0.2 FROM ingredients WHERE name = 'Farine T55'
UNION ALL SELECT @gateau_choc_id, id, 0.2 FROM ingredients WHERE name = 'Chocolat Noir 70%'
UNION ALL SELECT @gateau_choc_id, id, 0.15 FROM ingredients WHERE name = 'Beurre'
UNION ALL SELECT @gateau_choc_id, id, 0.4 FROM ingredients WHERE name = 'Œufs (douzaine)'
UNION ALL SELECT @gateau_choc_id, id, 0.15 FROM ingredients WHERE name = 'Sucre Blanc'
ON DUPLICATE KEY UPDATE quantity = quantity;

-- Ingrédients pour Chausson aux Pommes
INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity)
SELECT @chausson_id, id, 0.4 FROM ingredients WHERE name = 'Farine T55'
UNION ALL SELECT @chausson_id, id, 0.2 FROM ingredients WHERE name = 'Beurre'
UNION ALL SELECT @chausson_id, id, 0.3 FROM ingredients WHERE name = 'Œufs (douzaine)'
UNION ALL SELECT @chausson_id, id, 0.1 FROM ingredients WHERE name = 'Sucre Blanc'
UNION ALL SELECT @chausson_id, id, 0.5 FROM ingredients WHERE name = 'Citron'
ON DUPLICATE KEY UPDATE quantity = quantity;

-- Ingrédients pour Millefeuille
INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity)
SELECT @millefeuille_id, id, 0.3 FROM ingredients WHERE name = 'Farine T55'
UNION ALL SELECT @millefeuille_id, id, 0.2 FROM ingredients WHERE name = 'Beurre'
UNION ALL SELECT @millefeuille_id, id, 0.3 FROM ingredients WHERE name = 'Œufs (douzaine)'
UNION ALL SELECT @millefeuille_id, id, 0.2 FROM ingredients WHERE name = 'Crème Fraîche'
UNION ALL SELECT @millefeuille_id, id, 0.05 FROM ingredients WHERE name = 'Sucre Blanc'
ON DUPLICATE KEY UPDATE quantity = quantity;

-- Ingrédients pour Tarte au Citron Meringuée
INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity)
SELECT @tarte_citron_id, id, 0.3 FROM ingredients WHERE name = 'Farine T55'
UNION ALL SELECT @tarte_citron_id, id, 0.15 FROM ingredients WHERE name = 'Beurre'
UNION ALL SELECT @tarte_citron_id, id, 0.5 FROM ingredients WHERE name = 'Œufs (douzaine)'
UNION ALL SELECT @tarte_citron_id, id, 0.1 FROM ingredients WHERE name = 'Sucre Blanc'
UNION ALL SELECT @tarte_citron_id, id, 0.3 FROM ingredients WHERE name = 'Citron'
ON DUPLICATE KEY UPDATE quantity = quantity;

-- Ingrédients pour Macarons
INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity)
SELECT @macarons_id, id, 0.2 FROM ingredients WHERE name = 'Amandes'
UNION ALL SELECT @macarons_id, id, 0.15 FROM ingredients WHERE name = 'Sucre Blanc'
UNION ALL SELECT @macarons_id, id, 0.3 FROM ingredients WHERE name = 'Œufs (douzaine)'
UNION ALL SELECT @macarons_id, id, 0.1 FROM ingredients WHERE name = 'Chocolat Noir 70%'
UNION ALL SELECT @macarons_id, id, 0.05 FROM ingredients WHERE name = 'Framboise'
ON DUPLICATE KEY UPDATE quantity = quantity;

-- Ingrédients pour Pain de Campagne
INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity)
SELECT @pain_campagne_id, id, 0.5 FROM ingredients WHERE name = 'Farine T65'
UNION ALL SELECT @pain_campagne_id, id, 0.3 FROM ingredients WHERE name = 'Eau' OR 1=0  -- Eau n'existe pas, on skip
UNION ALL SELECT @pain_campagne_id, id, 0.01 FROM ingredients WHERE name = 'Levure Fraîche'
UNION ALL SELECT @pain_campagne_id, id, 0.01 FROM ingredients WHERE name = 'Sel Fin'
ON DUPLICATE KEY UPDATE quantity = quantity;

-- Ingrédients pour Baguette Tradition
INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity)
SELECT @baguette_id, id, 0.4 FROM ingredients WHERE name = 'Farine T55'
UNION ALL SELECT @baguette_id, id, 0.01 FROM ingredients WHERE name = 'Levure Fraîche'
UNION ALL SELECT @baguette_id, id, 0.01 FROM ingredients WHERE name = 'Sel Fin'
ON DUPLICATE KEY UPDATE quantity = quantity;

-- Ingrédients pour Pain Complet
INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity)
SELECT @pain_complet_id, id, 0.4 FROM ingredients WHERE name = 'Farine Complète'
UNION ALL SELECT @pain_complet_id, id, 0.1 FROM ingredients WHERE name = 'Farine T55'
UNION ALL SELECT @pain_complet_id, id, 0.01 FROM ingredients WHERE name = 'Levure Fraîche'
UNION ALL SELECT @pain_complet_id, id, 0.01 FROM ingredients WHERE name = 'Sel Fin'
ON DUPLICATE KEY UPDATE quantity = quantity;

-- Ingrédients pour Pain aux Noix
INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity)
SELECT @pain_noix_id, id, 0.4 FROM ingredients WHERE name = 'Farine T55'
UNION ALL SELECT @pain_noix_id, id, 0.1 FROM ingredients WHERE name = 'Noix'
UNION ALL SELECT @pain_noix_id, id, 0.02 FROM ingredients WHERE name = 'Miel'
UNION ALL SELECT @pain_noix_id, id, 0.01 FROM ingredients WHERE name = 'Levure Fraîche'
ON DUPLICATE KEY UPDATE quantity = quantity;

-- 5. Stock d'articles (produits finis)
-- Créer le stock pour chaque recette active
INSERT INTO article_stock (recipeId, stockPieces, minStock, maxStock)
SELECT r.id, 
  CASE 
    WHEN r.categoryId = 2 THEN FLOOR(20 + RAND() * 30)  -- Viennoiseries: 20-50 pièces
    WHEN r.categoryId = 1 THEN FLOOR(5 + RAND() * 15)   -- Pâtisseries: 5-20 pièces
    WHEN r.categoryId = 3 THEN FLOOR(10 + RAND() * 20)  -- Pains: 10-30 pièces
    ELSE FLOOR(5 + RAND() * 15)
  END,
  CASE 
    WHEN r.categoryId = 2 THEN 10
    WHEN r.categoryId = 1 THEN 3
    WHEN r.categoryId = 3 THEN 5
    ELSE 5
  END,
  CASE 
    WHEN r.categoryId = 2 THEN 100
    WHEN r.categoryId = 1 THEN 50
    WHEN r.categoryId = 3 THEN 80
    ELSE 50
  END
FROM recipes r
WHERE r.status = 'active'
ON DUPLICATE KEY UPDATE stockPieces = stockPieces;

-- Mettre à jour les prix des recettes (en fonction du coût estimé)
-- Les prix seront calculés automatiquement, mais on peut définir des prix de base
UPDATE recipes SET 
  price = CASE
    WHEN categoryId = 2 THEN 2.50 * servings  -- Viennoiseries: 2.50 DT par portion
    WHEN categoryId = 1 THEN 15.00 * servings -- Pâtisseries: 15 DT par portion
    WHEN categoryId = 3 THEN 2.00 * servings  -- Pains: 2 DT par portion
    ELSE 5.00 * servings
  END
WHERE price = 0;

-- Message de confirmation
SELECT 'Données chargées avec succès!' AS message,
  (SELECT COUNT(*) FROM categories) AS categories_count,
  (SELECT COUNT(*) FROM suppliers) AS suppliers_count,
  (SELECT COUNT(*) FROM ingredients) AS ingredients_count,
  (SELECT COUNT(*) FROM recipes) AS recipes_count,
  (SELECT COUNT(*) FROM article_stock) AS article_stock_count;

