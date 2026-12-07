// The ONLY file that talks to storage / the API.
// Backend partner: set VITE_USE_API=true in client/.env and adjust the `remote` part if needed.

import { seedRecipes } from "../data/seedRecipes";

const USE_API = import.meta.env.VITE_USE_API === "true";
const API = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";
const KEY = "recipes";
const CLIENT_KEY = "dishcovery_client_id";

function getClientId() {
  let clientId = localStorage.getItem(CLIENT_KEY);

  if (!clientId) {
    clientId = crypto.randomUUID();
    localStorage.setItem(CLIENT_KEY, clientId);
  }

  return clientId;
}

// Convert frontend recipe data to backend format
function toApiRecipe(recipe) {
  const prepTime = Number(recipe.prepTime);
  const cookTime = Number(recipe.cookTime);

  return {
    name: recipe.title,
    description: recipe.description ?? "",
    category: recipe.category,
    image_url: recipe.imageUrl ?? "",
    prep_time: prepTime,
    cook_time: cookTime,
    cooking_time: prepTime + cookTime,
    servings: Number(recipe.servings),
    ingredients: recipe.ingredients.map((item) => ({
      name: item.name,
      quantity: `${item.quantity} ${item.unit ?? ""}`.trim(),
    })),
    instructions: recipe.steps
      .map((step, index) => `${index + 1}. ${step.text}`)
      .join("\n"),
  };
}

// Convert backend response to frontend format
function fromApiRecipe(recipe) {
  return {
    id: String(recipe.id),
    title: recipe.name,
    description: recipe.description ?? "",
    category: recipe.category,
    prepTime: recipe.prep_time ?? 0,
    cookTime: recipe.cook_time ?? recipe.cooking_time ?? 0,
    servings: recipe.servings,
    imageUrl: recipe.image_url ?? "",
    isFavorite: Boolean(recipe.isFavorite),
    createdAt: recipe.created_at,
    updatedAt: recipe.updated_at,
    ingredients: (recipe.ingredients ?? []).map((item) => ({
      name: item.name,
      quantity: item.quantity,
      unit: "",
    })),
    steps: (recipe.instructions ?? "")
      .split("\n")
      .filter(Boolean)
      .map((line) => ({
        text: line.replace(/^\d+\.\s*/, ""),
      })),
  };
}

// API request helper
async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-Client-Id": getClientId(),
      ...options.headers,
    },
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const details = Array.isArray(body.details)
      ? body.details.map((item) => item.message).join(", ")
      : "";

    throw new Error(
      details || body.error || `Request failed (${response.status})`
    );
  }

  return body;
}

// Local storage implementation
const local = {
  getAll() {
    const stored = localStorage.getItem(KEY);

    if (stored) return JSON.parse(stored);

    localStorage.setItem(KEY, JSON.stringify(seedRecipes));
    return seedRecipes;
  },

  getById(id) {
    return this.getAll().find((recipe) => recipe.id === id);
  },

  create(recipe) {
    const recipes = this.getAll();
    const saved = {
      ...recipe,
      id: crypto.randomUUID(),
      isFavorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    localStorage.setItem(KEY, JSON.stringify([saved, ...recipes]));
    return saved;
  },

  update(id, updates) {
    const recipes = this.getAll();
    const updated = recipes.map((recipe) =>
      recipe.id === id
        ? { ...recipe, ...updates, updatedAt: new Date().toISOString() }
        : recipe
    );

    localStorage.setItem(KEY, JSON.stringify(updated));
    return updated.find((recipe) => recipe.id === id);
  },

  remove(id) {
    const recipes = this.getAll().filter((recipe) => recipe.id !== id);
    localStorage.setItem(KEY, JSON.stringify(recipes));
  },

  toggleFavorite(id) {
    const recipes = this.getAll().map((recipe) =>
      recipe.id === id
        ? { ...recipe, isFavorite: !recipe.isFavorite }
        : recipe
    );

    localStorage.setItem(KEY, JSON.stringify(recipes));
    return recipes.find((recipe) => recipe.id === id);
  },
};

// Remote API implementation
const remote = {
  async getAll() {
    const recipes = await request("/recipes");
    return recipes.map(fromApiRecipe);
  },

  async getById(id) {
    const recipe = await request(`/recipes/${id}`);
    return fromApiRecipe(recipe);
  },

  async create(recipe) {
    const saved = await request("/recipes", {
      method: "POST",
      body: JSON.stringify(toApiRecipe(recipe)),
    });

    return fromApiRecipe(saved);
  },

  async update(id, recipe) {
    const saved = await request(`/recipes/${id}`, {
      method: "PUT",
      body: JSON.stringify(toApiRecipe(recipe)),
    });

    return fromApiRecipe(saved);
  },

  async remove(id) {
    return request(`/recipes/${id}`, {
      method: "DELETE",
    });
  },

  async toggleFavorite(id) {
    const saved = await request(`/recipes/${id}/favorite`, {
      method: "PATCH",
    });

    return fromApiRecipe(saved);
  },
};

const impl = USE_API ? remote : local;

export const getRecipes = () => impl.getAll();
export const getRecipeById = (id) => impl.getById(id);
export const createRecipe = (recipe) => impl.create(recipe);
export const updateRecipe = (id, recipe) => impl.update(id, recipe);
export const deleteRecipe = (id) => impl.remove(id);
export const toggleFavorite = (id) => impl.toggleFavorite(id);