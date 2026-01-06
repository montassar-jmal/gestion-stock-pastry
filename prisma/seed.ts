import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Début du seeding...")

  // Créer les catégories
  const farines = await prisma.category.create({
    data: {
      name: "Farines",
      description: "Farines de blé, seigle, etc.",
      color: "#8B4513",
    },
  })

  const laitiers = await prisma.category.create({
    data: {
      name: "Produits laitiers",
      description: "Lait, beurre, crème, etc.",
      color: "#F5F5DC",
    },
  })

  const sucres = await prisma.category.create({
    data: {
      name: "Sucres",
      description: "Sucre blanc, cassonade, miel",
      color: "#FFE4B5",
    },
  })

  const chocolats = await prisma.category.create({
    data: {
      name: "Chocolat",
      description: "Chocolat noir, lait, blanc",
      color: "#6B4423",
    },
  })

  console.log("✅ Catégories créées")

  // Créer les fournisseurs
  const minoterie = await prisma.supplier.create({
    data: {
      name: "Minoterie Dupont",
      contact: "Pierre Dupont",
      email: "contact@minoterie-dupont.fr",
      phone: "01 23 45 67 89",
      address: "123 Rue de la Farine, 75001 Paris",
    },
  })

  const laiterie = await prisma.supplier.create({
    data: {
      name: "Laiterie Martin",
      contact: "Marie Martin",
      email: "info@laiterie-martin.fr",
      phone: "01 98 76 54 32",
      address: "456 Avenue du Lait, 69000 Lyon",
    },
  })

  const sucrerie = await prisma.supplier.create({
    data: {
      name: "Sucrerie Centrale",
      contact: "Jean Sucrier",
      email: "vente@sucrerie-centrale.fr",
      phone: "02 11 22 33 44",
      address: "789 Boulevard du Sucre, 13000 Marseille",
    },
  })

  const chocolaterie = await prisma.supplier.create({
    data: {
      name: "Chocolaterie Valrhona",
      contact: "Sophie Chocolat",
      email: "pro@valrhona.com",
      phone: "04 75 09 26 26",
      address: "12 Avenue du Général de Gaulle, 26600 Tain-l'Hermitage",
    },
  })

  console.log("✅ Fournisseurs créés")

  // Créer les ingrédients
  const farine = await prisma.ingredient.create({
    data: {
      name: "Farine T55",
      quantity: 50,
      unit: "kg",
      unitCost: 1.2,
      minStock: 10,
      maxStock: 100,
      categoryId: farines.id,
    },
  })

  const beurre = await prisma.ingredient.create({
    data: {
      name: "Beurre doux",
      quantity: 15,
      unit: "kg",
      unitCost: 6.5,
      minStock: 5,
      maxStock: 30,
      categoryId: laitiers.id,
    },
  })

  const sucre = await prisma.ingredient.create({
    data: {
      name: "Sucre blanc",
      quantity: 25,
      unit: "kg",
      unitCost: 0.9,
      minStock: 10,
      maxStock: 50,
      categoryId: sucres.id,
    },
  })

  const chocolat = await prisma.ingredient.create({
    data: {
      name: "Chocolat noir 70%",
      quantity: 8,
      unit: "kg",
      unitCost: 12.0,
      minStock: 5,
      maxStock: 20,
      categoryId: chocolats.id,
    },
  })

  const oeufs = await prisma.ingredient.create({
    data: {
      name: "Œufs frais",
      quantity: 120,
      unit: "pièce",
      unitCost: 0.25,
      minStock: 50,
      maxStock: 200,
      categoryId: laitiers.id,
    },
  })

  const lait = await prisma.ingredient.create({
    data: {
      name: "Lait entier",
      quantity: 18,
      unit: "L",
      unitCost: 1.1,
      minStock: 10,
      maxStock: 40,
      categoryId: laitiers.id,
    },
  })

  console.log("✅ Ingrédients créés")

  // Créer les recettes
  const croissant = await prisma.recipe.create({
    data: {
      name: "Croissant au beurre",
      description: "Croissant traditionnel français",
      preparationTime: 180,
      servings: 12,
      cost: 7.8,
      price: 1.5,
      status: "active",
      categoryId: farines.id,
      ingredients: {
        create: [
          { ingredientId: farine.id, quantity: 0.5 },
          { ingredientId: beurre.id, quantity: 0.25 },
          { ingredientId: sucre.id, quantity: 0.05 },
          { ingredientId: lait.id, quantity: 0.15 },
        ],
      },
    },
  })

  const painChoco = await prisma.recipe.create({
    data: {
      name: "Pain au chocolat",
      description: "Viennoiserie avec bâtonnets de chocolat",
      preparationTime: 180,
      servings: 12,
      cost: 9.2,
      price: 1.8,
      status: "active",
      categoryId: farines.id,
      ingredients: {
        create: [
          { ingredientId: farine.id, quantity: 0.5 },
          { ingredientId: beurre.id, quantity: 0.25 },
          { ingredientId: chocolat.id, quantity: 0.15 },
          { ingredientId: lait.id, quantity: 0.15 },
        ],
      },
    },
  })

  const gateau = await prisma.recipe.create({
    data: {
      name: "Gâteau au chocolat",
      description: "Gâteau moelleux au chocolat",
      preparationTime: 90,
      servings: 8,
      cost: 12.5,
      price: 25.0,
      status: "active",
      categoryId: chocolats.id,
      ingredients: {
        create: [
          { ingredientId: chocolat.id, quantity: 0.2 },
          { ingredientId: beurre.id, quantity: 0.15 },
          { ingredientId: sucre.id, quantity: 0.2 },
          { ingredientId: oeufs.id, quantity: 6 },
          { ingredientId: farine.id, quantity: 0.1 },
        ],
      },
    },
  })

  console.log("✅ Recettes créées")

  // Créer les clients
  const client1 = await prisma.client.create({
    data: {
      name: "Marie Dubois",
      email: "marie.dubois@email.com",
      phone: "06 12 34 56 78",
      address: "15 Rue de la Paix, 75001 Paris",
    },
  })

  const client2 = await prisma.client.create({
    data: {
      name: "Restaurant Le Bon Goût",
      email: "contact@restaurant-lebon.fr",
      phone: "01 42 33 44 55",
      address: "28 Avenue des Champs, 75008 Paris",
    },
  })

  const client3 = await prisma.client.create({
    data: {
      name: "Pierre Martin",
      email: "pierre.martin@gmail.com",
      phone: "06 98 76 54 32",
      address: "42 Boulevard Saint-Germain, 75005 Paris",
    },
  })

  console.log("✅ Clients créés")

  // Créer des commandes
  const order1 = await prisma.order.create({
    data: {
      orderNumber: "CMD-00001",
      clientId: client1.id,
      orderDate: new Date(),
      deliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      status: "pending",
      totalAmount: 27.0,
      notes: "Livraison le matin",
      items: {
        create: [
          {
            recipeId: croissant.id,
            quantity: 12,
            unitPrice: 1.5,
            subtotal: 18.0,
          },
          {
            recipeId: painChoco.id,
            quantity: 6,
            unitPrice: 1.8,
            subtotal: 10.8,
          },
        ],
      },
    },
  })

  const order2 = await prisma.order.create({
    data: {
      orderNumber: "CMD-00002",
      clientId: client2.id,
      orderDate: new Date(),
      deliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      status: "confirmed",
      totalAmount: 61.0,
      notes: "Commande pour événement",
      items: {
        create: [
          {
            recipeId: croissant.id,
            quantity: 24,
            unitPrice: 1.5,
            subtotal: 36.0,
          },
          {
            recipeId: gateau.id,
            quantity: 1,
            unitPrice: 25.0,
            subtotal: 25.0,
          },
        ],
      },
    },
  })

  console.log("✅ Commandes créées")

  // Créer des mouvements de stock
  await prisma.stockMovement.create({
    data: {
      ingredientId: farine.id,
      type: "in",
      quantity: 50,
      notes: "Réception livraison",
    },
  })

  await prisma.stockMovement.create({
    data: {
      ingredientId: farine.id,
      type: "out",
      quantity: 2,
      notes: "Production croissants",
    },
  })

  await prisma.stockMovement.create({
    data: {
      ingredientId: beurre.id,
      type: "in",
      quantity: 20,
      notes: "Réception livraison",
    },
  })

  console.log("✅ Mouvements de stock créés")

  // Créer des alertes
  await prisma.alert.create({
    data: {
      type: "stock",
      severity: "high",
      message: "Stock de chocolat noir faible",
      details: "Quantité actuelle: 8kg, Minimum: 5kg",
      isRead: false,
    },
  })

  await prisma.alert.create({
    data: {
      type: "order",
      severity: "medium",
      message: "Nouvelle commande reçue",
      details: "Commande CMD-00002 de Restaurant Le Bon Goût",
      isRead: false,
    },
  })

  await prisma.alert.create({
    data: {
      type: "expiry",
      severity: "critical",
      message: "Produit proche de la date d'expiration",
      details: "Lait entier expire dans 3 jours",
      isRead: false,
    },
  })

  console.log("✅ Alertes créées")
  console.log("🎉 Seeding terminé avec succès!")
}

main()
  .catch((e) => {
    console.error("❌ Erreur lors du seeding:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
