import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Clock, Users, Pencil, Trash2, ArrowLeft } from "lucide-react";
import { deleteRecipe, getRecipeById } from "../services/recipeService";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import EmptyState from "../components/ui/EmptyState";

export default function RecipeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [status, setStatus] = useState("loading");
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    let active = true;
    getRecipeById(id)
      .then((r) => {
        if (!active) return;
        setRecipe(r);
        setStatus("ok");
      })
      .catch(() => active && setStatus("notfound"));
    return () => {
      active = false;
    };
  }, [id]);

  async function handleDelete() {
    await deleteRecipe(id);
    navigate("/");
  }

  if (status === "loading") return <p>Loading recipe...</p>;
  if (status === "notfound")
    return (
      <EmptyState title="Recipe not found" text="It may have been deleted.">
        <Link to="/" className="btn">
          Back to recipes
        </Link>
      </EmptyState>
    );

  return (
    <article className="detail">
      <Link to="/" className="back">
        <ArrowLeft size={16} /> Back
      </Link>
      {recipe.imageUrl && (
        <img className="detail__img" src={recipe.imageUrl} alt={recipe.title} />
      )}
      <span className="badge">{recipe.category}</span>
      <h1>{recipe.title}</h1>
      <p className="muted">{recipe.description}</p>
      <p className="recipe-card__meta">
        <span>
          <Clock size={14} aria-hidden="true" /> Prep {recipe.prepTime} min
        </span>
        <span>
          <Clock size={14} aria-hidden="true" /> Cook {recipe.cookTime} min
        </span>
        <span>
          <Users size={14} aria-hidden="true" /> {recipe.servings} servings
        </span>
      </p>

      <div className="detail__cols">
        <section>
          <h2>Ingredients</h2>
          <ul className="ingredients">
            {recipe.ingredients.map((i, idx) => (
              <li key={idx}>
                {[i.quantity, i.unit, i.name].filter(Boolean).join(" ")}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Steps</h2>
          <ol className="steps">
            {recipe.steps.map((s, idx) => (
              <li key={idx}>{s.text}</li>
            ))}
          </ol>
        </section>
      </div>

      <div className="actions">
        <Link to={`/recipes/${id}/edit`} className="btn btn--ghost">
          <Pencil size={16} /> Edit
        </Link>
        <button
          type="button"
          className="btn btn--danger"
          onClick={() => setConfirmOpen(true)}
        >
          <Trash2 size={16} /> Delete
        </button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this recipe?"
        message="This cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </article>
  );
}
