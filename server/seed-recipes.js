
const { db, ready } = require("./database/db");

const stamp = "2026-11-24T10:00:00.000Z";

const recipes = [
  {
    name: "Fluffy Pancakes",
    description: "Soft and fluffy breakfast pancakes.",
    category: "Breakfast",
    prep_time: 10,
    cook_time: 15,
    servings: 4,
    image_url: "",
    ingredients: [
      { name: "Flour", quantity: "200 g" },
      { name: "Milk", quantity: "300 ml" },
      { name: "Eggs", quantity: "2" },
    ],
    instructions: [
      "Mix the dry ingredients in a bowl.",
      "Add the milk and eggs, then whisk until smooth.",
      "Cook on a hot pan until golden on both sides.",
    ].map((step, index) => `${index + 1}. ${step}`).join("\n"),
  },
  {
    name: "Chicken Caesar Salad",
    description: "A fresh and filling lunch salad.",
    category: "Lunch",
    prep_time: 15,
    cook_time: 10,
    servings: 2,
    image_url: "",
    ingredients: [
      { name: "Chicken breast", quantity: "2" },
      { name: "Romaine lettuce", quantity: "1 head" },
      { name: "Parmesan", quantity: "50 g" },
    ],
    instructions: [
      "Grill the chicken until cooked through.",
      "Chop the lettuce and slice the chicken.",
      "Toss everything with dressing and parmesan.",
    ].map((step, index) => `${index + 1}. ${step}`).join("\n"),
  },
  {
    name: "Chocolate Brownies",
    description: "Rich, fudgy chocolate brownies.",
    category: "Dessert",
    prep_time: 15,
    cook_time: 25,
    servings: 8,
    image_url: "",
    ingredients: [
      { name: "Dark chocolate", quantity: "200 g" },
      { name: "Butter", quantity: "150 g" },
      { name: "Sugar", quantity: "150 g" },
      { name: "Eggs", quantity: "3" },
    ],
    instructions: [
      "Melt the chocolate and butter together.",
      "Stir in the sugar and eggs.",
      "Bake at 180°C for about 25 minutes.",
    ].map((step, index) => `${index + 1}. ${step}`).join("\n"),
  },
  {
    name: "Spaghetti Bolognese",
    description: "Classic slow-simmered meat sauce.",
    category: "Dinner",
    prep_time: 15,
    cook_time: 45,
    servings: 4,
    image_url: "",
    ingredients: [
      { name: "Spaghetti", quantity: "400 g" },
      { name: "Ground beef", quantity: "500 g" },
      { name: "Tomato", quantity: "4" },
      { name: "Onion", quantity: "1" },
    ],
    instructions: [
      "Fry the onion, then brown the beef.",
      "Add chopped tomatoes and simmer for 30 minutes.",
      "Boil the spaghetti and serve with the sauce.",
    ].map((step, index) => `${index + 1}. ${step}`).join("\n"),
  },
];

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (error) {
      if (error) reject(error);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (error, row) => {
      if (error) reject(error);
      else resolve(row);
    });
  });
}

async function seedRecipes() {
  try {
    await ready;

    console.log("\nStarting recipe seeding...\n");

    await run("BEGIN TRANSACTION");

    try {
      for (const recipe of recipes) {
        // Skip recipes that already exist
        const existing = await get(
          "SELECT id FROM recipes WHERE name = ?",
          [recipe.name]
        );

        if (existing) {
          console.log(`Skipped: ${recipe.name} (already exists)`);
          continue;
        }

        // Insert recipe
        const result = await run(
          `INSERT INTO recipes
           (name, description, category, instructions,
            image_url, prep_time, cook_time, cooking_time, servings,
            created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            recipe.name,
            recipe.description,
            recipe.category,
            recipe.instructions,
            recipe.image_url,
            recipe.prep_time,
            recipe.cook_time,
            recipe.prep_time + recipe.cook_time,
            recipe.servings,
            stamp,
            stamp,
          ]
        );

        const recipeId = result.lastID;

        // Insert ingredients and connect them to the recipe
        for (const ingredient of recipe.ingredients) {
          await run(
            `INSERT INTO ingredients (name)
             VALUES (?)
             ON CONFLICT(name) DO NOTHING`,
            [ingredient.name]
          );

          const savedIngredient = await get(
            "SELECT id FROM ingredients WHERE name = ?",
            [ingredient.name]
          );

          await run(
            `INSERT INTO recipe_ingredients
             (recipe_id, ingredient_id, quantity)
             VALUES (?, ?, ?)`,
            [recipeId, savedIngredient.id, ingredient.quantity]
          );
        }

        console.log(`Added: ${recipe.name} (ID: ${recipeId})`);
      }

      await run("COMMIT");
      console.log("\nRecipe seeding completed successfully!");

    } catch (error) {
      await run("ROLLBACK");
      throw error;
    }

  } catch (error) {
    console.error("\nRecipe seeding failed:", error.message);
    process.exitCode = 1;

  } finally {
    db.close((error) => {
      if (error) {
        console.error("Database closing failed:", error.message);
      } else {
        console.log("Database connection closed.");
      }
    });
  }
}

seedRecipes();
