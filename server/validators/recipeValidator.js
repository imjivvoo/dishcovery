
const { z } = require("zod");

// Validate ingredient data
const ingredientSchema = z.object({
  name: z.string().trim().min(1).max(100),
  quantity: z.string().trim().min(1).max(100),
});

// Validate recipe data
const recipeSchema = z.object({
  name: z.string().trim().min(1).max(150),
  description: z.string().trim().max(1000).optional().default(""),
  category: z.string().trim().min(1).max(50),

  instructions: z.string().trim().min(1).max(10000),
  image_url: z.string().trim().optional().default(""),

  prep_time: z.number().int().min(0),
  cook_time: z.number().int().min(0),

  // Keep the combined time positive for the existing database column
  cooking_time: z.number().int().positive(),

  servings: z.number().int().positive(),
  ingredients: z.array(ingredientSchema).min(1).max(50),
});

module.exports = { recipeSchema };
