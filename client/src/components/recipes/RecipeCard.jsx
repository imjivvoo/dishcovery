import { Link } from "react-router-dom";
import { Clock, Users, Heart } from "lucide-react";

export default function RecipeCard({ recipe, onToggleFavorite }) {
  const totalTime = Number(recipe.prepTime) + Number(recipe.cookTime);

  return (
    <article className="recipe-card">
      {recipe.imageUrl && (
        <img
          className="recipe-card__img"
          src={recipe.imageUrl}
          alt={recipe.title}
          loading="lazy"
        />
      )}
      <div className="recipe-card__body">
        <div className="recipe-card__top">
          <span className="badge">{recipe.category}</span>
          <button
            type="button"
            className={`icon-btn ${recipe.isFavorite ? "icon-btn--active" : ""}`}
            aria-pressed={recipe.isFavorite}
            aria-label={
              recipe.isFavorite ? "Remove from favorites" : "Add to favorites"
            }
            onClick={() => onToggleFavorite(recipe.id)}
          >
            <Heart
              size={20}
              fill={recipe.isFavorite ? "currentColor" : "none"}
            />
          </button>
        </div>
        <h3 className="recipe-card__title">
          <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
        </h3>
        <p className="recipe-card__desc">{recipe.description}</p>
        <p className="recipe-card__meta">
          <span>
            <Clock size={14} aria-hidden="true" /> {totalTime} min
          </span>
          <span>
            <Users size={14} aria-hidden="true" /> {recipe.servings} servings
          </span>
        </p>
      </div>
    </article>
  );
}
