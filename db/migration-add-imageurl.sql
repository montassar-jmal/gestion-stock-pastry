-- Migration: Ajouter la colonne imageUrl à la table recipes
-- Exécutez ce script dans phpMyAdmin

-- Étape 1: Ajouter la colonne imageUrl
ALTER TABLE recipes 
ADD COLUMN imageUrl VARCHAR(500) NULL AFTER categoryId;
