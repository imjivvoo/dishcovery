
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

async function ensureAnonymousClient(clientId) {
  if (
    typeof clientId !== "string" ||
    clientId.length < 10 ||
    clientId.length > 100
  ) {
    throw new Error("Invalid client ID.");
  }

  await run(
    `INSERT INTO anonymous_clients (id)
     VALUES (?)
     ON CONFLICT(id) DO NOTHING`,
    [clientId]
  );
}

// Get a recipe with its ingredients
async function getRecipeById(id, clientId = null) {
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

  recipe.isFavorite = false;

  if (clientId) {
    const favorite = await get(
      `SELECT id FROM favorites
       WHERE client_id = ? AND recipe_id = ?`,
      [clientId, id]
    );

    recipe.isFavorite = Boolean(favorite);
  }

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
    const clientId = req.get("X-Client-Id");
    if (clientId) await ensureAnonymousClient(clientId);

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

      recipe.isFavorite = false;

      if (clientId) {
        const favorite = await get(
          `SELECT id FROM favorites
          WHERE client_id = ? AND recipe_id = ?`,
          [clientId, recipe.id]
        );

        recipe.isFavorite = Boolean(favorite);
      }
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
    const clientId = req.get("X-Client-Id");
    if (clientId) await ensureAnonymousClient(clientId);  

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid recipe ID." });
    }

    const recipe = await getRecipeById(id, clientId);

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
      (name, description, category, instructions,
        image_url, prep_time, cook_time, cooking_time, servings)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        data.description,
        data.category,
        data.instructions,
        data.image_url ?? "",
        data.prep_time,
        data.cook_time,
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
            image_url = ?,
            prep_time = ?,
            cook_time = ?,
            cooking_time = ?,
            servings = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?`,
        [
          data.name,
          data.description,
          data.category,
          data.instructions,
          data.image_url ?? "",
          data.prep_time,
          data.cook_time,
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

// Toggle favorite status
router.patch("/:id/favorite", async (req, res) => {
  try {
    await ready;

    const id = Number(req.params.id);
    const clientId = req.get("X-Client-Id");

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid recipe ID." });
    }

    if (!clientId) {
      return res.status(400).json({ error: "Client ID is required." });
    }

    await ensureAnonymousClient(clientId);

    const recipe = await get(
      `SELECT id FROM recipes WHERE id = ?`,
      [id]
    );

    if (!recipe) {
      return res.status(404).json({ error: "Recipe not found." });
    }

    const existingFavorite = await get(
      `SELECT id FROM favorites
       WHERE client_id = ? AND recipe_id = ?`,
      [clientId, id]
    );

    if (existingFavorite) {
      await run(
        `DELETE FROM favorites
         WHERE client_id = ? AND recipe_id = ?`,
        [clientId, id]
      );
    } else {
      await run(
        `INSERT INTO favorites (client_id, recipe_id)
         VALUES (?, ?)`,
        [clientId, id]
      );
    }

    const updatedRecipe = await getRecipeById(id, clientId);

    res.json(updatedRecipe);
  } catch (error) {
    console.error("Toggle favorite error:", error.message);
    res.status(500).json({ error: "Failed to toggle favorite." });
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