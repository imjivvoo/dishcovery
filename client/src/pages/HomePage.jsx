import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import useRecipes from "../hooks/useRecipes";
import { toggleFavorite } from "../services/recipeService";
import SearchBar from "../components/recipes/SearchBar";
import CategoryFilter from "../components/recipes/CategoryFilter";
import RecipeGrid from "../components/recipes/RecipeGrid";
import EmptyState from "../components/ui/EmptyState";

export default function HomePage() {
  const { recipes, loading, error, reload } = useRecipes();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recipes.filter((r) => {
      const okCategory = category === "All" || r.category === category;
      const okText =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(q));
      return okCategory && okText;
    });
  }, [recipes, query, category]);

  async function handleFavorite(id) {
    await toggleFavorite(id);
    reload();
  }

  return (
    <section>
      <div className="page-head">
        <h1>Recipes</h1>
        <Link to="/recipes/new" className="btn">
          Add recipe
        </Link>
      </div>
      <SearchBar value={query} onChange={setQuery} />
      <CategoryFilter value={category} onChange={setCategory} />

      {loading && <p>Loading recipes...</p>}
      {error && (
        <p role="alert" className="error">
          Could not load recipes: {error}
        </p>
      )}
      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          title="No recipes found"
          text="Try another search or category, or add a new recipe."
        />
      )}
      {!loading && !error && filtered.length > 0 && (
        <RecipeGrid recipes={filtered} onToggleFavorite={handleFavorite} />
      )}
    </section>
  );
}
