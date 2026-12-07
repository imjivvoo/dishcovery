
const { db, ready } = require("./database/db");

// Check database tables, recipes, image URLs, and favorites
async function checkDatabase() {
  try {
    await ready;

    console.log("\nDatabase initialization successful!\n");

    // Helper: execute SQLite queries as Promises
    function all(sql, params = []) {
      return new Promise((resolve, reject) => {
        db.all(sql, params, (error, rows) => {
          if (error) reject(error);
          else resolve(rows);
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

    // 1. Check all database tables
    const tables = await all(`
      SELECT name
      FROM sqlite_master
      WHERE type = 'table'
        AND name NOT LIKE 'sqlite_%'
      ORDER BY name
    `);

    console.log("=== CREATED TABLES ===");
    console.table(tables);
    console.log(`Total tables: ${tables.length}`);

    // 2. Check recipe image URLs
    const recipes = await all(`
      SELECT
        id,
        name,
        image_url,
        prep_time,
        cook_time,
        servings
      FROM recipes
      ORDER BY id
    `);

    console.log("\n=== RECIPES & IMAGE URLS ===");
    console.table(recipes);

    // 3. Check favorite records
    const favorites = await all(`
      SELECT
        f.id AS favorite_id,
        f.client_id,
        f.recipe_id,
        r.name AS recipe_name,
        f.created_at AS favorited_at
      FROM favorites f
      JOIN recipes r ON r.id = f.recipe_id
      ORDER BY f.created_at DESC
    `);

    console.log("\n=== FAVORITES ===");
    console.table(favorites);

    // 4. Check anonymous clients
    const clients = await all(`
      SELECT id, created_at
      FROM anonymous_clients
      ORDER BY created_at DESC
    `);

    console.log("\n=== ANONYMOUS CLIENTS ===");
    console.table(clients);

    // 5. Check total record counts
    const counts = await get(`
      SELECT
        (SELECT COUNT(*) FROM recipes) AS recipe_count,
        (SELECT COUNT(*) FROM favorites) AS favorite_count,
        (SELECT COUNT(*) FROM anonymous_clients) AS client_count
    `);

    console.log("\n=== DATABASE COUNTS ===");
    console.table([counts]);

    console.log("\nDatabase inspection completed successfully!");

  } catch (error) {
    console.error("\nDatabase test failed:", error.message);
    process.exitCode = 1;

  } finally {
    db.close((error) => {
      if (error) {
        console.error("Database closing failed:", error.message);
      } else {
        console.log("\nDatabase connection closed.");
      }
    });
  }
}

checkDatabase();
