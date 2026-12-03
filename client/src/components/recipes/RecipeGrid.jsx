import RecipeCard from "./RecipeCard";

export default function RecipeGrid({ recipes, onToggleFavorite }) {
  return (
    <div className="recipe-grid">
      {recipes.map((r) => (
        <RecipeCard key={r.id} recipe={r} onToggleFavorite={onToggleFavorite} />
      ))}
    </div>
  );
}
