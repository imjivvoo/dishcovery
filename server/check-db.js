
const { db, ready } = require("./database/db");

// Check whether all database tables were created
async function checkDatabase() {
  try {
    await ready;

    console.log("\nDatabase initialization successful!\n");

    // Retrieve all user-defined tables
    const tables = await new Promise((resolve, reject) => {
      db.all(
        `SELECT name
         FROM sqlite_master
         WHERE type = 'table'
         AND name NOT LIKE 'sqlite_%'
         ORDER BY name`,
        (error, rows) => {
          if (error) {
            reject(error);
          } else {
            resolve(rows);
          }
        }
      );
    });

    console.log("Created tables:");
    console.table(tables);

    console.log(`Total tables: ${tables.length}`);

    if (tables.length !== 5) {
      throw new Error("Expected 5 tables, but found a different number.");
    }

    console.log("\nAll 5 tables were created successfully!");
  } catch (error) {
    console.error("Database test failed:", error.message);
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

checkDatabase();