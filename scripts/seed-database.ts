import mysql from "mysql2/promise"
import * as dotenv from "dotenv"
import { fileURLToPath } from "url"
import { dirname, join } from "path"

// Charger les variables d'environnement
dotenv.config({ path: ".env.local" })

const DATABASE_URL = process.env.DATABASE_URL

if (!DATABASE_URL) {
  console.error("❌ DATABASE_URL n'est pas défini dans .env.local")
  process.exit(1)
}

// Parser l'URL de la base de données
const url = new URL(DATABASE_URL.replace("mysql://", "http://"))
const config = {
  host: url.hostname,
  port: Number.parseInt(url.port) || 3306,
  user: url.username,
  password: url.password,
  database: url.pathname.slice(1), // Enlever le premier /
}

async function seedDatabase() {
  let connection: mysql.Connection | null = null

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
    const [categories] = await connection.execute<any[]>("SELECT id, name FROM categories")
    const [suppliers] = await connection.execute<any[]>("SELECT id, name FROM suppliers")
    
    const catGeneral = categories.find((c: any) => c.name === "Général")?.id || categories[0]?.id
    const catPatisseries = categories.find((c: any) => c.name === "Pâtisseries")?.id
    const catViennoiseries = categories.find((c: any) => c.name === "Viennoiseries")?.id
    const catPains = categories.find((c: any) => c.name === "Pains")?.id
    
    const supFarine = suppliers.find((s: any) => s.name.includes("Farine"))?.id || suppliers[0]?.id
    const supLait = suppliers.find((s: any) => s.name.includes("Lait"))?.id || suppliers[1]?.id
    const supSucre = suppliers.find((s: any) => s.name.includes("Sucre"))?.id || suppliers[2]?.id
    const supFruits = suppliers.find((s: any) => s.name.includes("Fruits"))?.id || suppliers[3]?.id

    // 3. Ingrédients
    console.log("🥚 Insertion des ingrédients...")
    await connection.execute(`
      INSERT INTO ingredients (name, categoryId, quantity, unit, unitCost, minStock, maxStock, supplierId, status) VALUES
      ('Farine T55', ?, 500, 'kg', 1.20, 100, 1000, ?, 'ok'),
      ('Farine T65', ?, 300, 'kg', 1.25, 50, 500, ?, 'ok'),
      ('Farine Complète', ?, 200, 'kg', 1.50, 50, 400, ?, 'ok'),
      ('Sucre Blanc', ?, 200, 'kg', 1.80, 50, 300, ?, 'ok'),
      ('Sucre Roux', ?, 100, 'kg', 2.00, 20, 200, ?, 'ok'),
      ('Miel', ?, 50, 'kg', 25.00, 10, 100, ?, 'ok'),
      ('Lait Entier', ?, 200, 'L', 1.50, 50, 300, ?, 'ok'),
      ('Beurre', ?, 100, 'kg', 12.00, 20, 150, ?, 'ok'),
      ('Crème Fraîche', ?, 80, 'L', 8.00, 15, 120, ?, 'ok'),
      ('Fromage Blanc', ?, 60, 'kg', 6.00, 10, 100, ?, 'ok'),
      ('Œufs (douzaine)', ?, 100, 'pièce', 2.50, 20, 200, ?, 'ok'),
      ('Amandes', ?, 50, 'kg', 35.00, 10, 100, ?, 'ok'),
      ('Noisettes', ?, 30, 'kg', 40.00, 5, 60, ?, 'ok'),
      ('Noix', ?, 25, 'kg', 30.00, 5, 50, ?, 'ok'),
      ('Pistaches', ?, 20, 'kg', 50.00, 5, 40, ?, 'ok'),
      ('Chocolat Noir 70%', ?, 80, 'kg', 25.00, 15, 150, ?, 'ok'),
      ('Chocolat au Lait', ?, 60, 'kg', 22.00, 10, 120, ?, 'ok'),
      ('Chocolat Blanc', ?, 40, 'kg', 20.00, 10, 80, ?, 'ok'),
      ('Fraise', ?, 30, 'kg', 8.00, 5, 50, ?, 'ok'),
      ('Framboise', ?, 20, 'kg', 12.00, 3, 40, ?, 'ok'),
      ('Citron', ?, 50, 'kg', 3.00, 10, 100, ?, 'ok'),
      ('Vanille (gousse)', ?, 100, 'pièce', 2.00, 20, 200, ?, 'ok'),
      ('Cannelle', ?, 5, 'kg', 45.00, 1, 10, ?, 'ok'),
      ('Extrait de Vanille', ?, 10, 'L', 50.00, 2, 20, ?, 'ok'),
      ('Levure Fraîche', ?, 20, 'kg', 8.00, 5, 40, ?, 'ok'),
      ('Levure Chimique', ?, 10, 'kg', 6.00, 2, 20, ?, 'ok'),
      ('Bicarbonate de Soude', ?, 5, 'kg', 4.00, 1, 10, ?, 'ok'),
      ('Huile de Tournesol', ?, 100, 'L', 3.50, 20, 200, ?, 'ok'),
      ('Huile d''Olive', ?, 50, 'L', 15.00, 10, 100, ?, 'ok'),
      ('Sel Fin', ?, 8, 'kg', 0.50, 10, 50, ?, 'low'),
      ('Poivre Noir', ?, 2, 'kg', 12.00, 5, 20, ?, 'low'),
      ('Cardamome', ?, 0.5, 'kg', 60.00, 1, 5, ?, 'critical'),
      ('Safran', ?, 0.1, 'kg', 200.00, 0.2, 1, ?, 'critical')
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
    const [ingredients] = await connection.execute<any[]>("SELECT id, name FROM ingredients")
    const getIngredientId = (name: string) => ingredients.find((i: any) => i.name === name)?.id

    // 4. Recettes
    console.log("🍰 Insertion des recettes...")
    
    const recipes = [
      { name: 'Croissant au Beurre', desc: 'Croissant traditionnel au beurre, croustillant et feuilleté', prep: 180, servings: 12, price: 2.50, cat: catViennoiseries },
      { name: 'Pain au Chocolat', desc: 'Viennoiserie au chocolat, parfaite pour le petit-déjeuner', prep: 180, servings: 12, price: 2.80, cat: catViennoiseries },
      { name: 'Brioche Tressée', desc: 'Brioche moelleuse tressée, idéale pour le goûter', prep: 120, servings: 8, price: 3.00, cat: catViennoiseries },
      { name: 'Chausson aux Pommes', desc: 'Chausson feuilleté garni de compote de pommes', prep: 150, servings: 10, price: 2.50, cat: catViennoiseries },
      { name: 'Tarte aux Fraises', desc: 'Tarte aux fraises fraîches sur crème pâtissière', prep: 90, servings: 8, price: 15.00, cat: catPatisseries },
      { name: 'Éclair au Chocolat', desc: 'Éclair garni de crème pâtissière et nappé de chocolat', prep: 60, servings: 12, price: 3.50, cat: catPatisseries },
      { name: 'Millefeuille', desc: 'Pâtisserie feuilletée avec crème pâtissière et glaçage', prep: 120, servings: 8, price: 12.00, cat: catPatisseries },
      { name: 'Tarte au Citron Meringuée', desc: 'Tarte au citron avec meringue italienne', prep: 90, servings: 8, price: 14.00, cat: catPatisseries },
      { name: 'Gâteau au Chocolat', desc: 'Gâteau moelleux au chocolat noir 70%', prep: 60, servings: 10, price: 18.00, cat: catPatisseries },
      { name: 'Macarons (Assortiment)', desc: 'Macarons aux saveurs variées (vanille, chocolat, framboise)', prep: 120, servings: 24, price: 25.00, cat: catPatisseries },
      { name: 'Pain de Campagne', desc: 'Pain traditionnel au levain, croûte dorée', prep: 240, servings: 1, price: 2.00, cat: catPains },
      { name: 'Baguette Tradition', desc: 'Baguette croustillante à l''ancienne', prep: 180, servings: 1, price: 1.50, cat: catPains },
      { name: 'Pain Complet', desc: 'Pain aux céréales complètes, riche en fibres', prep: 240, servings: 1, price: 2.50, cat: catPains },
      { name: 'Pain aux Noix', desc: 'Pain aux noix et miel, moelleux et parfumé', prep: 200, servings: 1, price: 3.50, cat: catPains }
    ]

    const recipeIds: { [key: string]: number } = {}

    for (const recipe of recipes) {
      const [result]: any = await connection.execute(
        `INSERT INTO recipes (name, description, preparationTime, servings, cost, price, status, categoryId) 
         VALUES (?, ?, ?, ?, 0, ?, 'active', ?)
         ON DUPLICATE KEY UPDATE name=name`,
        [recipe.name, recipe.desc, recipe.prep, recipe.servings, recipe.price * recipe.servings, recipe.cat]
      )
      
      if (result.insertId) {
        recipeIds[recipe.name] = result.insertId
      } else {
        const [existing]: any = await connection.execute(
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
    const [catCount]: any = await connection.execute("SELECT COUNT(*) as count FROM categories")
    const [supCount]: any = await connection.execute("SELECT COUNT(*) as count FROM suppliers")
    const [ingCount]: any = await connection.execute("SELECT COUNT(*) as count FROM ingredients")
    const [recCount]: any = await connection.execute("SELECT COUNT(*) as count FROM recipes")
    const [stockCount]: any = await connection.execute("SELECT COUNT(*) as count FROM article_stock")

    console.log("=".repeat(50))
    console.log("✅ SEED TERMINÉ AVEC SUCCÈS!")
    console.log("=".repeat(50))
    console.log(`📁 Catégories: ${catCount[0].count}`)
    console.log(`🏢 Fournisseurs: ${supCount[0].count}`)
    console.log(`🥚 Ingrédients: ${ingCount[0].count}`)
    console.log(`🍰 Recettes: ${recCount[0].count}`)
    console.log(`📦 Stock d'articles: ${stockCount[0].count}`)
    console.log("=".repeat(50))

  } catch (error: any) {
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

