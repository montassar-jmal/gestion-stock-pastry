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
// Format: mysql://user:password@host:port/database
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

async function seedDatabase() {
  let connection = null

  try {
    console.log("🔌 Connexion à la base de données...")
    connection = await mysql.createConnection(config)
    console.log("✅ Connecté à la base de données\n")

    // 1. Catégories
    console.log("📁 Insertion des catégories...")
    await connection.execute(`
      INSERT INTO categories (name, description, color) VALUES
      ('Pâtisseries', 'Gâteaux, tartes, desserts', '#FF6B6B'),
      ('Viennoiseries', 'Croissants, pains au chocolat, brioches', '#4ECDC4'),
      ('Pains', 'Pains traditionnels et spéciaux', '#FFE66D'),
      ('Boissons', 'Jus, café, thé', '#95E1D3'),
      ('Amuse-gueules', 'Petits snacks et apéritifs', '#F38181'),
      ('Général', 'Catégorie par défaut', '#000000')
      ON DUPLICATE KEY UPDATE name=name
    `)
    console.log("✅ Catégories insérées\n")

    // 2. Fournisseurs
    console.log("🏢 Insertion des fournisseurs...")
    await connection.execute(`
      INSERT INTO suppliers (name, contact, phone, email, address) VALUES
      ('Fournisseur Farine Tunis', 'Ahmed Ben Ali', '71234567', 'ahmed@farine.tn', 'Avenue Habib Bourguiba, Tunis'),
      ('Lait & Dérivés SARL', 'Fatma Trabelsi', '71234568', 'contact@lait.tn', 'Zone Industrielle, Sfax'),
      ('Sucre & Confiserie', 'Mohamed Khelifi', '71234569', 'info@sucrerie.tn', 'Route de Gabès, Sfax'),
      ('Fruits & Légumes Express', 'Salma Ammar', '71234570', 'salma@fruits.tn', 'Marché Central, Tunis')
      ON DUPLICATE KEY UPDATE name=name
    `)
    console.log("✅ Fournisseurs insérés\n")

    // Récupérer les IDs
    const [categories] = await connection.execute("SELECT id, name FROM categories")
    const [suppliers] = await connection.execute("SELECT id, name FROM suppliers")
    
    const catGeneral = categories.find(c => c.name === "Général")?.id || categories[0]?.id
    const catPatisseries = categories.find(c => c.name === "Pâtisseries")?.id
    const catViennoiseries = categories.find(c => c.name === "Viennoiseries")?.id
    const catPains = categories.find(c => c.name === "Pains")?.id
    
    const supFarine = suppliers.find(s => s.name.includes("Farine"))?.id || suppliers[0]?.id
    const supLait = suppliers.find(s => s.name.includes("Lait"))?.id || suppliers[1]?.id
    const supSucre = suppliers.find(s => s.name.includes("Sucre"))?.id || suppliers[2]?.id
    const supFruits = suppliers.find(s => s.name.includes("Fruits"))?.id || suppliers[3]?.id

    // 3. Ingrédients
    console.log("🥚 Insertion des ingrédients...")
    await connection.execute(`
      INSERT INTO ingredients (name, categoryId, quantity, unit, unitCost, minStock, maxStock, supplierId) VALUES
      ('Farine T55', ?, 500, 'kg', 1.20, 100, 1000, ?),
      ('Farine T65', ?, 300, 'kg', 1.25, 50, 500, ?),
      ('Farine Complète', ?, 200, 'kg', 1.50, 50, 400, ?),
      ('Sucre Blanc', ?, 200, 'kg', 1.80, 50, 300, ?),
      ('Sucre Roux', ?, 100, 'kg', 2.00, 20, 200, ?),
      ('Miel', ?, 50, 'kg', 25.00, 10, 100, ?),
      ('Lait Entier', ?, 200, 'L', 1.50, 50, 300, ?),
      ('Beurre', ?, 100, 'kg', 12.00, 20, 150, ?),
      ('Crème Fraîche', ?, 80, 'L', 8.00, 15, 120, ?),
      ('Fromage Blanc', ?, 60, 'kg', 6.00, 10, 100, ?),
      ('Œufs (douzaine)', ?, 100, 'pièce', 2.50, 20, 200, ?),
      ('Amandes', ?, 50, 'kg', 35.00, 10, 100, ?),
      ('Noisettes', ?, 30, 'kg', 40.00, 5, 60, ?),
      ('Noix', ?, 25, 'kg', 30.00, 5, 50, ?),
      ('Pistaches', ?, 20, 'kg', 50.00, 5, 40, ?),
      ('Chocolat Noir 70%', ?, 80, 'kg', 25.00, 15, 150, ?),
      ('Chocolat au Lait', ?, 60, 'kg', 22.00, 10, 120, ?),
      ('Chocolat Blanc', ?, 40, 'kg', 20.00, 10, 80, ?),
      ('Fraise', ?, 30, 'kg', 8.00, 5, 50, ?),
      ('Framboise', ?, 20, 'kg', 12.00, 3, 40, ?),
      ('Citron', ?, 50, 'kg', 3.00, 10, 100, ?),
      ('Vanille (gousse)', ?, 100, 'pièce', 2.00, 20, 200, ?),
      ('Cannelle', ?, 5, 'kg', 45.00, 1, 10, ?),
      ('Extrait de Vanille', ?, 10, 'L', 50.00, 2, 20, ?),
      ('Levure Fraîche', ?, 20, 'kg', 8.00, 5, 40, ?),
      ('Levure Chimique', ?, 10, 'kg', 6.00, 2, 20, ?),
      ('Bicarbonate de Soude', ?, 5, 'kg', 4.00, 1, 10, ?),
      ('Huile de Tournesol', ?, 100, 'L', 3.50, 20, 200, ?),
      ('Huile d''Olive', ?, 50, 'L', 15.00, 10, 100, ?),
      ('Sel Fin', ?, 8, 'kg', 0.50, 10, 50, ?),
      ('Poivre Noir', ?, 2, 'kg', 12.00, 5, 20, ?),
      ('Cardamome', ?, 0.5, 'kg', 60.00, 1, 5, ?),
      ('Safran', ?, 0.1, 'kg', 200.00, 0.2, 1, ?)
      ON DUPLICATE KEY UPDATE name=name
    `, [
      catGeneral, supFarine, catGeneral, supFarine, catGeneral, supFarine,
      catGeneral, supSucre, catGeneral, supSucre, catGeneral, supSucre,
      catGeneral, supLait, catGeneral, supLait, catGeneral, supLait, catGeneral, supLait,
      catGeneral, supLait, catGeneral, supFruits, catGeneral, supFruits, catGeneral, supFruits, catGeneral, supFruits,
      catGeneral, supSucre, catGeneral, supSucre, catGeneral, supSucre,
      catGeneral, supFruits, catGeneral, supFruits, catGeneral, supFruits,
      catGeneral, supSucre, catGeneral, supSucre, catGeneral, supSucre,
      catGeneral, supFarine, catGeneral, supSucre, catGeneral, supSucre,
      catGeneral, supFarine, catGeneral, supFarine,
      catGeneral, supFarine, catGeneral, supSucre, catGeneral, supSucre, catGeneral, supSucre
    ])
    console.log("✅ Ingrédients insérés\n")

    // Récupérer les IDs des ingrédients
    const [ingredients] = await connection.execute("SELECT id, name FROM ingredients")
    const getIngredientId = (name) => ingredients.find(i => i.name === name)?.id

    // 4. Recettes
    console.log("🍰 Insertion des recettes...")
    
    // URLs d'images libres de droits (Unsplash)
    const recipes = [
      { name: 'Croissant au Beurre', desc: 'Croissant traditionnel au beurre, croustillant et feuilleté', prep: 180, servings: 12, price: 2.50, cat: catViennoiseries, imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&h=300&fit=crop' },
      { name: 'Pain au Chocolat', desc: 'Viennoiserie au chocolat, parfaite pour le petit-déjeuner', prep: 180, servings: 12, price: 2.80, cat: catViennoiseries, imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop' },
      { name: 'Brioche Tressée', desc: 'Brioche moelleuse tressée, idéale pour le goûter', prep: 120, servings: 8, price: 3.00, cat: catViennoiseries, imageUrl: 'https://images.unsplash.com/photo-1608198093002-d4e21b1b1a1d?w=400&h=300&fit=crop' },
      { name: 'Chausson aux Pommes', desc: 'Chausson feuilleté garni de compote de pommes', prep: 150, servings: 10, price: 2.50, cat: catViennoiseries, imageUrl: 'https://images.unsplash.com/photo-1621303837174-89787a7d4729?w=400&h=300&fit=crop' },
      { name: 'Tarte aux Fraises', desc: 'Tarte aux fraises fraîches sur crème pâtissière', prep: 90, servings: 8, price: 15.00, cat: catPatisseries, imageUrl: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&h=300&fit=crop' },
      { name: 'Éclair au Chocolat', desc: 'Éclair garni de crème pâtissière et nappé de chocolat', prep: 60, servings: 12, price: 3.50, cat: catPatisseries, imageUrl: 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=400&h=300&fit=crop' },
      { name: 'Millefeuille', desc: 'Pâtisserie feuilletée avec crème pâtissière et glaçage', prep: 120, servings: 8, price: 12.00, cat: catPatisseries, imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop' },
      { name: 'Tarte au Citron Meringuée', desc: 'Tarte au citron avec meringue italienne', prep: 90, servings: 8, price: 14.00, cat: catPatisseries, imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&h=300&fit=crop' },
      { name: 'Gâteau au Chocolat', desc: 'Gâteau moelleux au chocolat noir 70%', prep: 60, servings: 10, price: 18.00, cat: catPatisseries, imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop' },
      { name: 'Macarons (Assortiment)', desc: 'Macarons aux saveurs variées (vanille, chocolat, framboise)', prep: 120, servings: 24, price: 25.00, cat: catPatisseries, imageUrl: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&h=300&fit=crop' },
      { name: 'Pain de Campagne', desc: 'Pain traditionnel au levain, croûte dorée', prep: 240, servings: 1, price: 2.00, cat: catPains, imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop' },
      { name: 'Baguette Tradition', desc: 'Baguette croustillante à l\'ancienne', prep: 180, servings: 1, price: 1.50, cat: catPains, imageUrl: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&h=300&fit=crop' },
      { name: 'Pain Complet', desc: 'Pain aux céréales complètes, riche en fibres', prep: 240, servings: 1, price: 2.50, cat: catPains, imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop' },
      { name: 'Pain aux Noix', desc: 'Pain aux noix et miel, moelleux et parfumé', prep: 200, servings: 1, price: 3.50, cat: catPains, imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop' }
    ]

    const recipeIds = {}

    for (const recipe of recipes) {
      const [result] = await connection.execute(
        `INSERT INTO recipes (name, description, preparationTime, servings, cost, price, status, categoryId, imageUrl) 
         VALUES (?, ?, ?, ?, 0, ?, 'active', ?, ?)
         ON DUPLICATE KEY UPDATE name=name, imageUrl=VALUES(imageUrl)`,
        [recipe.name, recipe.desc, recipe.prep, recipe.servings, recipe.price * recipe.servings, recipe.cat, recipe.imageUrl || null]
      )
      
      if (result.insertId) {
        recipeIds[recipe.name] = result.insertId
      } else {
        const [existing] = await connection.execute(
          "SELECT id FROM recipes WHERE name = ?",
          [recipe.name]
        )
        if (existing && existing.length > 0) {
          recipeIds[recipe.name] = existing[0].id
        }
      }
    }
    console.log("✅ Recettes insérées\n")

    // 5. Ingrédients des recettes
    console.log("🔗 Liaison recettes-ingrédients...")
    
    const recipeIngredients = [
      { recipe: 'Croissant au Beurre', ingredients: [
        { name: 'Farine T55', qty: 0.5 }, { name: 'Beurre', qty: 0.25 }, { name: 'Œufs (douzaine)', qty: 0.5 },
        { name: 'Lait Entier', qty: 0.125 }, { name: 'Levure Fraîche', qty: 0.01 }, { name: 'Sel Fin', qty: 0.01 }
      ]},
      { recipe: 'Pain au Chocolat', ingredients: [
        { name: 'Farine T55', qty: 0.5 }, { name: 'Beurre', qty: 0.25 }, { name: 'Chocolat au Lait', qty: 0.2 },
        { name: 'Œufs (douzaine)', qty: 0.5 }, { name: 'Lait Entier', qty: 0.125 }, { name: 'Levure Fraîche', qty: 0.01 }
      ]},
      { recipe: 'Brioche Tressée', ingredients: [
        { name: 'Farine T55', qty: 0.4 }, { name: 'Beurre', qty: 0.15 }, { name: 'Œufs (douzaine)', qty: 0.3 },
        { name: 'Lait Entier', qty: 0.1 }, { name: 'Sucre Blanc', qty: 0.02 }, { name: 'Levure Fraîche', qty: 0.01 }
      ]},
      { recipe: 'Chausson aux Pommes', ingredients: [
        { name: 'Farine T55', qty: 0.4 }, { name: 'Beurre', qty: 0.2 }, { name: 'Œufs (douzaine)', qty: 0.3 },
        { name: 'Sucre Blanc', qty: 0.1 }, { name: 'Citron', qty: 0.5 }
      ]},
      { recipe: 'Tarte aux Fraises', ingredients: [
        { name: 'Farine T55', qty: 0.3 }, { name: 'Beurre', qty: 0.15 }, { name: 'Œufs (douzaine)', qty: 0.5 },
        { name: 'Crème Fraîche', qty: 0.2 }, { name: 'Sucre Blanc', qty: 0.05 }, { name: 'Fraise', qty: 1.5 }
      ]},
      { recipe: 'Éclair au Chocolat', ingredients: [
        { name: 'Farine T55', qty: 0.25 }, { name: 'Beurre', qty: 0.1 }, { name: 'Œufs (douzaine)', qty: 0.3 },
        { name: 'Crème Fraîche', qty: 0.15 }, { name: 'Sucre Blanc', qty: 0.03 }, { name: 'Chocolat Noir 70%', qty: 0.15 }
      ]},
      { recipe: 'Millefeuille', ingredients: [
        { name: 'Farine T55', qty: 0.3 }, { name: 'Beurre', qty: 0.2 }, { name: 'Œufs (douzaine)', qty: 0.3 },
        { name: 'Crème Fraîche', qty: 0.2 }, { name: 'Sucre Blanc', qty: 0.05 }
      ]},
      { recipe: 'Tarte au Citron Meringuée', ingredients: [
        { name: 'Farine T55', qty: 0.3 }, { name: 'Beurre', qty: 0.15 }, { name: 'Œufs (douzaine)', qty: 0.5 },
        { name: 'Sucre Blanc', qty: 0.1 }, { name: 'Citron', qty: 0.3 }
      ]},
      { recipe: 'Gâteau au Chocolat', ingredients: [
        { name: 'Farine T55', qty: 0.2 }, { name: 'Chocolat Noir 70%', qty: 0.2 }, { name: 'Beurre', qty: 0.15 },
        { name: 'Œufs (douzaine)', qty: 0.4 }, { name: 'Sucre Blanc', qty: 0.15 }
      ]},
      { recipe: 'Macarons (Assortiment)', ingredients: [
        { name: 'Amandes', qty: 0.2 }, { name: 'Sucre Blanc', qty: 0.15 }, { name: 'Œufs (douzaine)', qty: 0.3 },
        { name: 'Chocolat Noir 70%', qty: 0.1 }, { name: 'Framboise', qty: 0.05 }
      ]},
      { recipe: 'Pain de Campagne', ingredients: [
        { name: 'Farine T65', qty: 0.5 }, { name: 'Levure Fraîche', qty: 0.01 }, { name: 'Sel Fin', qty: 0.01 }
      ]},
      { recipe: 'Baguette Tradition', ingredients: [
        { name: 'Farine T55', qty: 0.4 }, { name: 'Levure Fraîche', qty: 0.01 }, { name: 'Sel Fin', qty: 0.01 }
      ]},
      { recipe: 'Pain Complet', ingredients: [
        { name: 'Farine Complète', qty: 0.4 }, { name: 'Farine T55', qty: 0.1 },
        { name: 'Levure Fraîche', qty: 0.01 }, { name: 'Sel Fin', qty: 0.01 }
      ]},
      { recipe: 'Pain aux Noix', ingredients: [
        { name: 'Farine T55', qty: 0.4 }, { name: 'Noix', qty: 0.1 }, { name: 'Miel', qty: 0.02 },
        { name: 'Levure Fraîche', qty: 0.01 }
      ]}
    ]

    for (const ri of recipeIngredients) {
      const recipeId = recipeIds[ri.recipe]
      if (!recipeId) continue

      // Supprimer les anciens ingrédients
      await connection.execute("DELETE FROM recipe_ingredients WHERE recipeId = ?", [recipeId])

      // Insérer les nouveaux
      for (const ing of ri.ingredients) {
        const ingId = getIngredientId(ing.name)
        if (ingId) {
          await connection.execute(
            "INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity) VALUES (?, ?, ?)",
            [recipeId, ingId, ing.qty]
          )
        }
      }
    }
    console.log("✅ Ingrédients des recettes liés\n")

    // 6. Stock d'articles
    console.log("📦 Création du stock d'articles...")
    for (const [name, recipeId] of Object.entries(recipeIds)) {
      const recipe = recipes.find(r => r.name === name)
      if (!recipe) continue

      let stockPieces = 0
      let minStock = 0
      let maxStock = 0

      if (recipe.cat === catViennoiseries) {
        stockPieces = Math.floor(20 + Math.random() * 30) // 20-50
        minStock = 10
        maxStock = 100
      } else if (recipe.cat === catPatisseries) {
        stockPieces = Math.floor(5 + Math.random() * 15) // 5-20
        minStock = 3
        maxStock = 50
      } else if (recipe.cat === catPains) {
        stockPieces = Math.floor(10 + Math.random() * 20) // 10-30
        minStock = 5
        maxStock = 80
      }

      await connection.execute(
        `INSERT INTO article_stock (recipeId, stockPieces, minStock, maxStock) 
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE stockPieces = VALUES(stockPieces)`,
        [recipeId, stockPieces, minStock, maxStock]
      )
    }
    console.log("✅ Stock d'articles créé\n")

    // Statistiques finales
    const [catCount] = await connection.execute("SELECT COUNT(*) as count FROM categories")
    const [supCount] = await connection.execute("SELECT COUNT(*) as count FROM suppliers")
    const [ingCount] = await connection.execute("SELECT COUNT(*) as count FROM ingredients")
    const [recCount] = await connection.execute("SELECT COUNT(*) as count FROM recipes")
    const [stockCount] = await connection.execute("SELECT COUNT(*) as count FROM article_stock")

    console.log("=".repeat(50))
    console.log("✅ SEED TERMINÉ AVEC SUCCÈS!")
    console.log("=".repeat(50))
    console.log(`📁 Catégories: ${catCount[0].count}`)
    console.log(`🏢 Fournisseurs: ${supCount[0].count}`)
    console.log(`🥚 Ingrédients: ${ingCount[0].count}`)
    console.log(`🍰 Recettes: ${recCount[0].count}`)
    console.log(`📦 Stock d'articles: ${stockCount[0].count}`)
    console.log("=".repeat(50))

  } catch (error) {
    console.error("❌ Erreur lors du seed:", error.message)
    console.error(error)
    process.exit(1)
  } finally {
    if (connection) {
      await connection.end()
      console.log("\n🔌 Connexion fermée")
    }
  }
}

// Exécuter le seed
seedDatabase()

