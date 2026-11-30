
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getRecipes } from "../api/recipes";

function HomePage() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch recipes when the page loads
  useEffect(() => {
    async function fetchRecipes() {
      try {
        setLoading(true);
        setError("");

        const data = await getRecipes();
        setRecipes(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Failed to load recipes.");
      } finally {
        setLoading(false);
      }
    }

    fetchRecipes();
  }, []);

  if (loading) {
    return <p>Loading recipes...</p>;
  }

  if (error) {
    return <p role="alert">Error: {error}</p>;
  }

  return (
    <main>
      <h1>Discover Recipes</h1>
      <p>Find your next favorite meal!</p>

      <div>
        <Link to="/recipes/new">Add a Recipe</Link>
      </div>

      {recipes.length === 0 ? (
        <p>No recipes yet. Add your first recipe!</p>
      ) : (
        <section>
          <h2>All Recipes</h2>

          <div className="recipe-list">
            {recipes.map((recipe) => (
              <article key={recipe.id} className="recipe-card">
                <h3>
                  <Link to={`/recipes/${recipe.id}`}>
                    {recipe.name}
                  </Link>
                </h3>

                <p>{recipe.description}</p>
                <p>Category: {recipe.category}</p>
                <p>Cooking time: {recipe.cooking_time} minutes</p>
                <p>Servings: {recipe.servings}</p>

                <Link to={`/recipes/${recipe.id}`}>
                  View Recipe
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default HomePage;
