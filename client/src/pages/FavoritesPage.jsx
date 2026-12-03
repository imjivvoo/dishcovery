import { Link } from "react-router-dom";
import useRecipes from "../hooks/useRecipes";
import { toggleFavorite } from "../services/recipeService";
import RecipeGrid from "../components/recipes/RecipeGrid";
import EmptyState from "../components/ui/EmptyState";

export default function FavoritesPage() {
  const { recipes, loading, error, reload } = useRecipes();
  const favorites = recipes.filter((r) => r.isFavorite);

  async function handleFavorite(id) {
    await toggleFavorite(id);
    reload();
  }

  return (
    <section>
      <h1>Favorites</h1>
      {loading && <p>Loading...</p>}
      {error && (
        <p role="alert" className="error">
          Could not load recipes: {error}
        </p>
      )}
      {!loading && !error && favorites.length === 0 && (
        <EmptyState
          title="No favorites yet"
          text="Tap the heart on a recipe to save it here."
        >
          <Link to="/" className="btn">
            Browse recipes
          </Link>
        </EmptyState>
      )}
      {favorites.length > 0 && (
        <RecipeGrid recipes={favorites} onToggleFavorite={handleFavorite} />
      )}
    </section>
  );
}
