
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
  cooking_time: z.number().int().positive(),
  servings: z.number().int().positive(),
  ingredients: z.array(ingredientSchema).min(1).max(50),
});

module.exports = { recipeSchema };