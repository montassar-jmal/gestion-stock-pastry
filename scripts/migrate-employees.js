import mysql from "mysql2/promise"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Charger les variables d'environnement depuis .env.local
const envPath = path.join(process.cwd(), ".env.local")
let DATABASE_URL = process.env.DATABASE_URL

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8")
  const envLines = envContent.split("\n")
  for (const line of envLines) {
    if (line.startsWith("DATABASE_URL=")) {
      DATABASE_URL = line.split("=")[1].trim().replace(/^["']|["']$/g, "")
      break
    }
  }
}

if (!DATABASE_URL) {
  console.error("❌ DATABASE_URL n'est pas défini dans .env.local")
  process.exit(1)
}

// Parser l'URL de la base de données
let config
try {
  const url = new URL(DATABASE_URL.replace("mysql://", "http://"))
  config = {
    host: url.hostname,
    port: Number.parseInt(url.port) || 3306,
    user: url.username,
    password: url.password || "",
    database: url.pathname.slice(1), // Enlever le premier /
  }
} catch (error) {
  // Essayer avec regex si URL.parse échoue
  const urlMatch = DATABASE_URL.match(/mysql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/)
  if (!urlMatch) {
    // Essayer sans port
    const urlMatch2 = DATABASE_URL.match(/mysql:\/\/([^:]+):([^@]+)@([^\/]+)\/(.+)/)
    if (urlMatch2) {
      config = {
        host: urlMatch2[3],
        port: 3306,
        user: urlMatch2[1],
        password: urlMatch2[2],
        database: urlMatch2[4],
      }
    } else {
      console.error("❌ Format DATABASE_URL invalide:", DATABASE_URL)
      process.exit(1)
    }
  } else {
    config = {
      host: urlMatch[3],
      port: Number.parseInt(urlMatch[4]) || 3306,
      user: urlMatch[1],
      password: urlMatch[2],
      database: urlMatch[5],
    }
  }
}

async function runMigration() {
  let connection = null

  try {
    console.log("🔌 Connexion à la base de données...")
    connection = await mysql.createConnection(config)
    console.log("✅ Connecté à la base de données\n")

    // Lire le fichier SQL
    const sqlPath = path.join(__dirname, "..", "db", "migration-employees.sql")
    const sqlContent = fs.readFileSync(sqlPath, "utf-8")

    console.log("📝 Exécution de la migration SQL...\n")

    // Nettoyer le contenu SQL (enlever les commentaires)
    const cleanSql = sqlContent
      .split("\n")
      .filter((line) => !line.trim().startsWith("--"))
      .join("\n")

    // Diviser en requêtes individuelles (séparées par ;)
    // Utiliser une regex pour mieux gérer les requêtes multi-lignes
    const statements = cleanSql
      .split(/;\s*(?=\n|$)/)
      .map((s) => s.trim().replace(/\n/g, " ").replace(/\s+/g, " "))
      .filter((s) => s.length > 0)

    // Séparer les tables et les index
    const tableStatements = statements.filter((s) => s.toUpperCase().includes("CREATE TABLE"))
    const indexStatements = statements.filter((s) => s.toUpperCase().includes("CREATE INDEX"))

    console.log(`📋 Trouvé ${tableStatements.length} tables et ${indexStatements.length} index à créer\n`)

    // D'abord créer les tables
    console.log("📊 Création des tables...")
    for (let i = 0; i < tableStatements.length; i++) {
      const statement = tableStatements[i]
      const tableMatch = statement.match(/CREATE TABLE.*?IF NOT EXISTS\s+(\w+)/i) || statement.match(/CREATE TABLE\s+(\w+)/i)
      const tableName = tableMatch ? tableMatch[1] : `table_${i + 1}`
      
      try {
        // Exécuter la requête
        await connection.execute(statement)
        console.log(`✅ Table créée: ${tableName}`)
        
        // Vérifier que la table existe vraiment
        const [check] = await connection.execute(`SHOW TABLES LIKE '${tableName}'`)
        if (check.length === 0) {
          console.log(`⚠️  Table ${tableName} créée mais non trouvée lors de la vérification`)
        }
      } catch (err) {
        if (err.message.includes("already exists") || err.code === "ER_TABLE_EXISTS_ERROR") {
          console.log(`⚠️  Table existe déjà: ${tableName}`)
        } else {
          console.error(`❌ Erreur lors de la création de la table ${tableName}:`, err.message)
          console.error(`   Requête: ${statement.substring(0, 100)}...`)
          throw err
        }
      }
    }

    // Ensuite créer les index
    console.log("\n📇 Création des index...")
    for (let i = 0; i < indexStatements.length; i++) {
      const statement = indexStatements[i]
      const indexMatch = statement.match(/CREATE INDEX\s+(\w+)/i)
      const indexName = indexMatch ? indexMatch[1] : `index_${i + 1}`
      
      try {
        await connection.execute(statement)
        console.log(`✅ Index créé: ${indexName}`)
      } catch (err) {
        if (
          err.message.includes("already exists") ||
          err.message.includes("Duplicate") ||
          err.code === "ER_DUP_KEYNAME" ||
          err.message.includes("doesn't exist") ||
          err.code === "ER_NO_SUCH_TABLE"
        ) {
          console.log(`⚠️  Index existe déjà ou table manquante: ${indexName}`)
        } else {
          console.log(`⚠️  Erreur index (peut être ignorée): ${err.message.split("\n")[0]}`)
        }
      }
    }

    // Vérifier que les tables existent
    console.log("\n🔍 Vérification des tables créées...")
    const [allTables] = await connection.execute("SHOW TABLES")
    const tableNames = allTables.map((t) => Object.values(t)[0])
    
    const employeesExists = tableNames.includes("employees")
    const attendanceExists = tableNames.includes("attendance")
    const advancesExists = tableNames.includes("advances")

    console.log("=".repeat(50))
    console.log("✅ MIGRATION TERMINÉE AVEC SUCCÈS!")
    console.log("=".repeat(50))
    console.log(`📊 Table employees: ${employeesExists ? "✅ Créée" : "❌ Manquante"}`)
    console.log(`📊 Table attendance: ${attendanceExists ? "✅ Créée" : "❌ Manquante"}`)
    console.log(`📊 Table advances: ${advancesExists ? "✅ Créée" : "❌ Manquante"}`)
    console.log("=".repeat(50))
    
    if (!employeesExists || !attendanceExists || !advancesExists) {
      console.log("\n⚠️  Certaines tables sont manquantes. Vérifiez les erreurs ci-dessus.")
      process.exit(1)
    }

  } catch (error) {
    console.error("❌ Erreur lors de la migration:", error.message)
    console.error(error)
    process.exit(1)
  } finally {
    if (connection) {
      await connection.end()
      console.log("\n🔌 Connexion fermée")
    }
  }
}

// Exécuter la migration
runMigration()

