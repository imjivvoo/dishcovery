import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  createRecipe,
  getRecipeById,
  updateRecipe,
} from "../services/recipeService";
import RecipeForm from "../components/recipes/RecipeForm";

export default function RecipeFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    getRecipeById(id)
      .then((r) => active && setInitial(r))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  async function handleSubmit(values) {
    setSubmitting(true);
    setError(null);
    try {
      const saved = isEdit
        ? await updateRecipe(id, values)
        : await createRecipe(values);
      navigate(`/recipes/${saved.id}`);
    } catch (e) {
      setError(e.message);
      setSubmitting(false);
    }
  }

  if (loading) return <p>Loading...</p>;

  return (
    <section>
      <h1>{isEdit ? "Edit recipe" : "Add recipe"}</h1>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {(!isEdit || initial) && (
        <RecipeForm
          defaultValues={initial ?? undefined}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel={isEdit ? "Save changes" : "Create recipe"}
        />
      )}
    </section>
  );
}
