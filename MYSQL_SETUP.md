# Configuration MySQL avec XAMPP

## Étapes de configuration

### 1. Démarrer XAMPP
- Ouvrez XAMPP Control Panel
- Démarrez les services **Apache** et **MySQL**

### 2. Créer la base de données
1. Ouvrez phpMyAdmin (http://localhost/phpmyadmin)
2. Créez une nouvelle base de données nommée `stock`
3. Sélectionnez le collationnement `utf8mb4_unicode_ci` (recommandé)

### 3. Configurer le fichier .env
Créez un fichier `.env` à la racine du projet avec le contenu suivant :

```env
# Database URL for MySQL/MariaDB via XAMPP
# Format: mysql://user:password@host:port/database
# Default XAMPP MySQL configuration:
# - Host: localhost
# - Port: 3306
# - User: root
# - Password: (usually empty by default in XAMPP)
# - Database: stock

DATABASE_URL="mysql://root:@localhost:3306/stock"

# Si vous avez un mot de passe pour root, utilisez:
# DATABASE_URL="mysql://root:votre_mot_de_passe@localhost:3306/stock"

# Next.js
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Note:** Si vous avez configuré un mot de passe pour l'utilisateur `root` dans MySQL, modifiez la ligne `DATABASE_URL` en conséquence.

### 4. Générer le client Prisma et créer les tables
Exécutez les commandes suivantes dans le terminal :

```bash
# Générer le client Prisma
npx prisma generate

# Créer les tables dans la base de données
npx prisma db push

# (Optionnel) Remplir la base de données avec des données de test
npm run db:seed
```

### 5. Vérifier la connexion
Vous pouvez vérifier que tout fonctionne en ouvrant Prisma Studio :

```bash
npx prisma studio
```

Cela ouvrira une interface graphique pour visualiser et gérer vos données.

## Résolution de problèmes

### Erreur de connexion
- Vérifiez que MySQL est démarré dans XAMPP
- Vérifiez que le port 3306 n'est pas utilisé par un autre service
- Vérifiez les identifiants dans le fichier `.env`

### Erreur "Access denied"
- Vérifiez le mot de passe MySQL dans le fichier `.env`
- Si vous n'avez pas de mot de passe, laissez le champ vide après les deux points : `mysql://root:@localhost:3306/stock`

### Erreur "Database does not exist"
- Assurez-vous d'avoir créé la base de données `stock` dans phpMyAdmin
- Vérifiez que le nom de la base de données dans `.env` correspond exactement

## Commandes utiles

```bash
# Générer le client Prisma
npm run db:generate

# Synchroniser le schéma avec la base de données
npm run db:push

# Remplir la base de données avec des données de test
npm run db:seed

# Ouvrir Prisma Studio
npm run db:studio
```

