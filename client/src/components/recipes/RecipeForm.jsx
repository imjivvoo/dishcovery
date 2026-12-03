import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { recipeSchema } from "../../utils/validation";
import { CATEGORIES } from "../../utils/constants";

const emptyValues = {
  title: "",
  description: "",
  category: "",
  prepTime: 0,
  cookTime: 0,
  servings: 1,
  imageUrl: "",
  ingredients: [{ name: "", quantity: "", unit: "" }],
  steps: [{ text: "" }],
};

function FieldError({ error }) {
  return error?.message ? (
    <p role="alert" className="error">
      {error.message}
    </p>
  ) : null;
}

export default function RecipeForm({
  defaultValues,
  onSubmit,
  submitting,
  submitLabel,
}) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(recipeSchema),
    defaultValues: defaultValues ?? emptyValues,
  });
  const ing = useFieldArray({ control, name: "ingredients" });
  const stp = useFieldArray({ control, name: "steps" });

  return (
    <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="field">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          aria-invalid={!!errors.title}
          {...register("title")}
        />
        <FieldError error={errors.title} />
      </div>

      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          rows="3"
          aria-invalid={!!errors.description}
          {...register("description")}
        />
        <FieldError error={errors.description} />
      </div>

      <div className="field">
        <label htmlFor="category">Category</label>
        <select
          id="category"
          aria-invalid={!!errors.category}
          {...register("category")}
        >
          <option value="">Choose a category</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <FieldError error={errors.category} />
      </div>

      <div className="form__row">
        <div className="field">
          <label htmlFor="prepTime">Prep time (min)</label>
          <input
            id="prepTime"
            type="number"
            min="0"
            {...register("prepTime")}
          />
          <FieldError error={errors.prepTime} />
        </div>
        <div className="field">
          <label htmlFor="cookTime">Cook time (min)</label>
          <input
            id="cookTime"
            type="number"
            min="0"
            {...register("cookTime")}
          />
          <FieldError error={errors.cookTime} />
        </div>
        <div className="field">
          <label htmlFor="servings">Servings</label>
          <input
            id="servings"
            type="number"
            min="1"
            {...register("servings")}
          />
          <FieldError error={errors.servings} />
        </div>
      </div>

      <div className="field">
        <label htmlFor="imageUrl">Image URL (optional)</label>
        <input
          id="imageUrl"
          type="url"
          placeholder="https://..."
          {...register("imageUrl")}
        />
        <FieldError error={errors.imageUrl} />
      </div>

      <fieldset className="form__group">
        <legend>Ingredients</legend>
        {ing.fields.map((f, i) => (
          <div key={f.id} className="row">
            <div className="field">
              <label className="sr-only" htmlFor={`ing-name-${i}`}>
                Ingredient {i + 1} name
              </label>
              <input
                id={`ing-name-${i}`}
                placeholder="Name"
                {...register(`ingredients.${i}.name`)}
              />
              <FieldError error={errors.ingredients?.[i]?.name} />
            </div>
            <div className="field field--small">
              <label className="sr-only" htmlFor={`ing-qty-${i}`}>
                Ingredient {i + 1} quantity
              </label>
              <input
                id={`ing-qty-${i}`}
                placeholder="Qty"
                {...register(`ingredients.${i}.quantity`)}
              />
              <FieldError error={errors.ingredients?.[i]?.quantity} />
            </div>
            <div className="field field--small">
              <label className="sr-only" htmlFor={`ing-unit-${i}`}>
                Ingredient {i + 1} unit
              </label>
              <input
                id={`ing-unit-${i}`}
                placeholder="Unit"
                {...register(`ingredients.${i}.unit`)}
              />
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label={`Remove ingredient ${i + 1}`}
              disabled={ing.fields.length === 1}
              onClick={() => ing.remove(i)}
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
        <FieldError error={errors.ingredients} />
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => ing.append({ name: "", quantity: "", unit: "" })}
        >
          <Plus size={16} /> Add ingredient
        </button>
      </fieldset>

      <fieldset className="form__group">
        <legend>Steps</legend>
        {stp.fields.map((f, i) => (
          <div key={f.id} className="row">
            <div className="field">
              <label className="sr-only" htmlFor={`step-${i}`}>
                Step {i + 1}
              </label>
              <textarea
                id={`step-${i}`}
                rows="2"
                placeholder={`Step ${i + 1}`}
                {...register(`steps.${i}.text`)}
              />
              <FieldError error={errors.steps?.[i]?.text} />
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label={`Remove step ${i + 1}`}
              disabled={stp.fields.length === 1}
              onClick={() => stp.remove(i)}
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => stp.append({ text: "" })}
        >
          <Plus size={16} /> Add step
        </button>
      </fieldset>

      <button type="submit" className="btn" disabled={submitting}>
        {submitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
