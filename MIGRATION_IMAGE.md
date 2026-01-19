# 🔧 Migration : Ajouter le champ imageUrl aux recettes

## ⚠️ Important

Vous devez exécuter cette migration SQL pour ajouter le champ `imageUrl` à la table `recipes` dans votre base de données.

## 📋 Instructions

### Méthode 1 : Via phpMyAdmin (Recommandé)

1. Ouvrez phpMyAdmin (http://localhost/phpmyadmin)
2. Sélectionnez la base de données `stock`
3. Cliquez sur l'onglet **SQL** en haut
4. Copiez et collez le code suivant :

```sql
ALTER TABLE recipes 
ADD COLUMN imageUrl VARCHAR(500) NULL AFTER categoryId;
```

5. Cliquez sur **Exécuter**

### Méthode 2 : Via la ligne de commande MySQL

```bash
mysql -u root -p stock < db/migration-add-imageurl.sql
```

Ou si vous n'avez pas de mot de passe :

```bash
mysql -u root stock < db/migration-add-imageurl.sql
```

## ✅ Vérification

Pour vérifier que la colonne a été ajoutée, exécutez cette requête dans phpMyAdmin :

```sql
DESCRIBE recipes;
```

Vous devriez voir la colonne `imageUrl` dans la liste.

## 🐛 En cas d'erreur

Si vous obtenez l'erreur "Duplicate column name", cela signifie que la colonne existe déjà. Vous pouvez ignorer cette erreur.

## 📝 Note

Après avoir exécuté cette migration, vous pourrez uploader des images pour vos recettes depuis votre PC.

