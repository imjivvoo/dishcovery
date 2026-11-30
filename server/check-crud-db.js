
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "database", "recipebook.sqlite");
const db = new sqlite3.Database(dbPath);

const recipeId = 1;

db.serialize(() => {
  console.log("\n--- Recipe DB Check ---");

  db.get(
    "SELECT * FROM recipes WHERE id = ?",
    [recipeId],
    (error, recipe) => {
      if (error) {
        console.error(error.message);
        return;
      }

      console.log("Recipe:", recipe || "Not found (deleted successfully)");
    }
  );

  db.get(
    "SELECT COUNT(*) AS count FROM recipe_ingredients WHERE recipe_id = ?",
    [recipeId],
    (error, result) => {
      if (error) {
        console.error(error.message);
        return;
      }

      console.log("Related recipe ingredients:", result.count);
    }
  );

  db.get(
    "SELECT COUNT(*) AS count FROM recipes",
    (error, result) => {
      if (error) {
        console.error(error.message);
        return;
      }

      console.log("Total recipes:", result.count);
    }
  );
});

db.close();
