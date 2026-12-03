import { z } from "zod";
import { CATEGORIES } from "./constants";

const isUrl = (v) => {
  try {
    new URL(v);
    return true;
  } catch {
    return false;
  }
};

export const recipeSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters"),
  description: z.string().trim().max(300, "Maximum 300 characters"),
  category: z
    .string()
    .refine((v) => CATEGORIES.includes(v), "Please choose a category"),
  prepTime: z.coerce.number().min(0, "Cannot be negative"),
  cookTime: z.coerce.number().min(0, "Cannot be negative"),
  servings: z.coerce.number().int("Whole number only").min(1, "At least 1"),
  imageUrl: z
    .string()
    .trim()
    .refine((v) => v === "" || isUrl(v), "Enter a valid URL (or leave empty)"),
  ingredients: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Ingredient name is required"),
        quantity: z.string().trim().min(1, "Quantity is required"),
        unit: z.string().trim(),
      }),
    )
    .min(1, "Add at least one ingredient"),
  steps: z
    .array(z.object({ text: z.string().trim().min(3, "Step is too short") }))
    .min(1, "Add at least one step"),
});
