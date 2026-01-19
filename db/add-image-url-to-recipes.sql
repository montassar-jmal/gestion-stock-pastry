-- Ajouter la colonne imageUrl à la table recipes si elle n'existe pas déjà
ALTER TABLE recipes 
ADD COLUMN IF NOT EXISTS imageUrl VARCHAR(500) NULL AFTER categoryId;

