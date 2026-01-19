# 🔧 Migration : Gestion des Employés

## ⚠️ Important

Vous devez exécuter cette migration SQL pour créer les tables nécessaires à la gestion des employés.

## 📋 Instructions

### Méthode 1 : Via phpMyAdmin (Recommandé)

1. Ouvrez phpMyAdmin (http://localhost/phpmyadmin)
2. Sélectionnez la base de données `stock`
3. Cliquez sur l'onglet **SQL** en haut
4. Ouvrez le fichier `db/migration-employees.sql`
5. Copiez tout le contenu et collez-le dans la zone SQL
6. Cliquez sur **Exécuter**

### Méthode 2 : Via la ligne de commande MySQL

```bash
mysql -u root -p stock < db/migration-employees.sql
```

Ou si vous n'avez pas de mot de passe :

```bash
mysql -u root stock < db/migration-employees.sql
```

## ✅ Vérification

Pour vérifier que les tables ont été créées, exécutez cette requête dans phpMyAdmin :

```sql
SHOW TABLES LIKE 'employees';
SHOW TABLES LIKE 'attendance';
SHOW TABLES LIKE 'advances';
```

## 📝 Tables créées

### 1. `employees`
- Informations des employés (nom, prénom, téléphone, salaire)
- Statut (actif, inactif, en congé)
- Date d'embauche

### 2. `attendance`
- Présence quotidienne des employés
- Heures d'entrée et de sortie
- Nombre d'heures travaillées
- Statut (présent, absent, etc.)

### 3. `advances`
- Acomptes (avances sur salaire)
- Montant et date
- Raison de l'acompte
- Statut (en attente, approuvé)

## 🎯 Fonctionnalités

Après cette migration, vous pourrez :

1. **Ajouter des employés** : Nom, prénom, numéro de téléphone, salaire
2. **Marquer la présence** : Bouton pour marquer la présence quotidienne
3. **Suivre les jours travaillés** : Affichage du nombre de jours travaillés par mois
4. **Gérer les acomptes** : Ajouter des acomptes et suivre le total
5. **Calculer le salaire net** : Salaire - acomptes = salaire net

## 📊 Statistiques disponibles

- Nombre de jours travaillés par mois
- Total d'heures travaillées
- Total des acomptes
- Salaire net (salaire - acomptes)

