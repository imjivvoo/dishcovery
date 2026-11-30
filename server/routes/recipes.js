
const express = require("express");
const { db, ready } = require("../database/db");
const { recipeSchema } = require("../validators/recipeValidator");

const router = express.Router();

// Convert SQLite db.get into a Promise
function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (error, row) => {
      if (error) reject(error);
      else resolve(row);
    });
  });
}

// Convert SQLite db.all into a Promise
function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (error, rows) => {
      if (error) reject(error);
      else resolve(rows);
    });
  });
}

// Convert SQLite db.run into a Promise
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (error) {
      if (error) reject(error);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

// Get a recipe with its ingredients
async function getRecipeById(id) {
  const recipe = await get(
    `SELECT * FROM recipes WHERE id = ?`,
    [id]
  );

  if (!recipe) return null;

  recipe.ingredients = await all(
    `SELECT ingredients.name, recipe_ingredients.quantity
     FROM recipe_ingredients
     JOIN ingredients
       ON ingredients.id = recipe_ingredients.ingredient_id
     WHERE recipe_ingredients.recipe_id = ?
     ORDER BY ingredients.name`,
    [id]
  );

  return recipe;
}

// Save ingredients and connect them to a recipe
async function saveIngredients(recipeId, ingredients) {
  for (const ingredient of ingredients) {
    await run(
      `INSERT INTO ingredients (name)
       VALUES (?)
       ON CONFLICT(name) DO NOTHING`,
      [ingredient.name]
    );

    const savedIngredient = await get(
      `SELECT id FROM ingredients WHERE name = ?`,
      [ingredient.name]
    );

    await run(
      `INSERT INTO recipe_ingredients
       (recipe_id, ingredient_id, quantity)
       VALUES (?, ?, ?)`,
      [recipeId, savedIngredient.id, ingredient.quantity]
    );
  }
}

// 1. Get all recipes
router.get("/", async (req, res) => {
  try {
    await ready;

    const recipes = await all(
      `SELECT * FROM recipes ORDER BY created_at DESC`
    );

    for (const recipe of recipes) {
      recipe.ingredients = await all(
        `SELECT ingredients.name, recipe_ingredients.quantity
         FROM recipe_ingredients
         JOIN ingredients
           ON ingredients.id = recipe_ingredients.ingredient_id
         WHERE recipe_ingredients.recipe_id = ?
         ORDER BY ingredients.name`,
        [recipe.id]
      );
    }

    res.json(recipes);
  } catch (error) {
    console.error("Get recipes error:", error.message);
    res.status(500).json({ error: "Failed to retrieve recipes." });
  }
});

// 2. Get one recipe by ID
router.get("/:id", async (req, res) => {
  try {
    await ready;

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid recipe ID." });
    }

    const recipe = await getRecipeById(id);

    if (!recipe) {
      return res.status(404).json({ error: "Recipe not found." });
    }

    res.json(recipe);
  } catch (error) {
    console.error("Get recipe error:", error.message);
    res.status(500).json({ error: "Failed to retrieve recipe." });
  }
});

// 3. Create a recipe
router.post("/", async (req, res) => {
  try {
    await ready;

    const validation = recipeSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: "Invalid recipe data.",
        details: validation.error.issues,
      });
    }

    const data = validation.data;

    await run("BEGIN TRANSACTION");

    try {
      const result = await run(
        `INSERT INTO recipes
         (name, description, category, instructions, cooking_time, servings)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          data.name,
          data.description,
          data.category,
          data.instructions,
          data.cooking_time,
          data.servings,
        ]
      );

      await saveIngredients(result.lastID, data.ingredients);
      await run("COMMIT");

      const recipe = await getRecipeById(result.lastID);

      res.status(201).json(recipe);
    } catch (error) {
      await run("ROLLBACK");
      throw error;
    }
  } catch (error) {
    console.error("Create recipe error:", error.message);
    res.status(500).json({ error: "Failed to create recipe." });
  }
});

// 4. Update a recipe
router.put("/:id", async (req, res) => {
  try {
    await ready;

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid recipe ID." });
    }

    const validation = recipeSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: "Invalid recipe data.",
        details: validation.error.issues,
      });
    }

    const existingRecipe = await get(
      `SELECT id FROM recipes WHERE id = ?`,
      [id]
    );

    if (!existingRecipe) {
      return res.status(404).json({ error: "Recipe not found." });
    }

    const data = validation.data;

    await run("BEGIN TRANSACTION");

    try {
      await run(
        `UPDATE recipes
         SET name = ?,
             description = ?,
             category = ?,
             instructions = ?,
             cooking_time = ?,
             servings = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [
          data.name,
          data.description,
          data.category,
          data.instructions,
          data.cooking_time,
          data.servings,
          id,
        ]
      );

      await run(
        `DELETE FROM recipe_ingredients WHERE recipe_id = ?`,
        [id]
      );

      await saveIngredients(id, data.ingredients);
      await run("COMMIT");

      const updatedRecipe = await getRecipeById(id);

      res.json(updatedRecipe);
    } catch (error) {
      await run("ROLLBACK");
      throw error;
    }
  } catch (error) {
    console.error("Update recipe error:", error.message);
    res.status(500).json({ error: "Failed to update recipe." });
  }
});

// 5. Delete a recipe
router.delete("/:id", async (req, res) => {
  try {
    await ready;

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid recipe ID." });
    }

    const result = await run(
      `DELETE FROM recipes WHERE id = ?`,
      [id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: "Recipe not found." });
    }

    res.json({ message: "Recipe deleted successfully." });
  } catch (error) {
    console.error("Delete recipe error:", error.message);
    res.status(500).json({ error: "Failed to delete recipe." });
  }
});

module.exports = router;