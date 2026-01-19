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

