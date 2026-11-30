
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

// 1. Define the database file path
const databasePath = path.join(__dirname, "recipebook.sqlite");

// 2. Connect to the SQLite database
const db = new sqlite3.Database(databasePath, (error) => {
  if (error) {
    console.error("Database connection failed:", error.message);
  } else {
    console.log("Connected to SQLite database.");
  }
});

// 3. Initialize the database tables
const ready = new Promise((resolve, reject) => {
  // Enable foreign key constraints
  db.run("PRAGMA foreign_keys = ON", (error) => {
    if (error) {
      return reject(error);
    }

    const schema = `
      -- Store recipe information
      CREATE TABLE IF NOT EXISTS recipes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        category TEXT NOT NULL,
        instructions TEXT NOT NULL,
        cooking_time INTEGER NOT NULL CHECK (cooking_time > 0),
        servings INTEGER NOT NULL CHECK (servings > 0),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Store unique ingredient names
      CREATE TABLE IF NOT EXISTS ingredients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL COLLATE NOCASE UNIQUE
      );

      -- Connect recipes with their ingredients
      CREATE TABLE IF NOT EXISTS recipe_ingredients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        recipe_id INTEGER NOT NULL,
        ingredient_id INTEGER NOT NULL,
        quantity TEXT NOT NULL,

        FOREIGN KEY (recipe_id)
          REFERENCES recipes(id)
          ON DELETE CASCADE,

        FOREIGN KEY (ingredient_id)
          REFERENCES ingredients(id)
          ON DELETE CASCADE,

        UNIQUE (recipe_id, ingredient_id)
      );

      -- Store anonymous browser identifiers
      CREATE TABLE IF NOT EXISTS anonymous_clients (
        id TEXT PRIMARY KEY,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Store favorite recipes for each anonymous client
      CREATE TABLE IF NOT EXISTS favorites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_id TEXT NOT NULL,
        recipe_id INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (client_id)
          REFERENCES anonymous_clients(id)
          ON DELETE CASCADE,

        FOREIGN KEY (recipe_id)
          REFERENCES recipes(id)
          ON DELETE CASCADE,

        UNIQUE (client_id, recipe_id)
      );

      -- Create indexes to improve search performance
      CREATE INDEX IF NOT EXISTS idx_recipes_name
      ON recipes(name);

      CREATE INDEX IF NOT EXISTS idx_recipes_category
      ON recipes(category);

      CREATE INDEX IF NOT EXISTS idx_ingredients_name
      ON ingredients(name);

      CREATE INDEX IF NOT EXISTS idx_favorites_client
      ON favorites(client_id);
    `;

    db.exec(schema, (error) => {
      if (error) {
        console.error("Database initialization failed:", error.message);
        return reject(error);
      }

      console.log("All database tables are ready.");
      resolve();
    });
  });
});

// 4. Export the database connection and initialization promise
module.exports = { db, ready };