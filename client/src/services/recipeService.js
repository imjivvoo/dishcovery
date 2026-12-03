// The ONLY file that talks to storage / the API.
// Backend partner: set VITE_USE_API=true in client/.env and adjust the `remote` part if needed.
import { seedRecipes } from "../data/seedRecipes";

const USE_API = import.meta.env.VITE_USE_API === "true";
const API = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";
const KEY = "recipes";

/* ---------- LocalStorage version (used while backend is not ready) ---------- */
const read = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* fall back to seed data */
  }
  localStorage.setItem(KEY, JSON.stringify(seedRecipes));
  return seedRecipes;
};
const write = (list) => localStorage.setItem(KEY, JSON.stringify(list));
const delay = (value) =>
  new Promise((resolve) => setTimeout(() => resolve(value), 200));

const local = {
  getAll: async () => delay(read()),
  getById: async (id) => {
    const recipe = read().find((r) => r.id === id);
    if (!recipe) throw new Error("Recipe not found");
    return delay(recipe);
  },
  create: async (data) => {
    const now = new Date().toISOString();
    const recipe = {
      ...data,
      id: crypto.randomUUID(),
      isFavorite: false,
      createdAt: now,
      updatedAt: now,
    };
    write([recipe, ...read()]);
    return delay(recipe);
  },
  update: async (id, data) => {
    const list = read();
    const i = list.findIndex((r) => r.id === id);
    if (i === -1) throw new Error("Recipe not found");
    list[i] = { ...list[i], ...data, id, updatedAt: new Date().toISOString() };
    write(list);
    return delay(list[i]);
  },
  remove: async (id) => {
    write(read().filter((r) => r.id !== id));
    return delay(true);
  },
  toggleFavorite: async (id) => {
    const list = read();
    const recipe = list.find((r) => r.id === id);
    if (!recipe) throw new Error("Recipe not found");
    recipe.isFavorite = !recipe.isFavorite;
    write(list);
    return delay(recipe);
  },
};

/* ---------- API version (backend partner) ---------- */
async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `HTTP ${res.status}`);
  }
  return res.status === 204 ? true : res.json();
}

const remote = {
  getAll: () => request("/recipes"),
  getById: (id) => request(`/recipes/${id}`),
  create: (data) =>
    request("/recipes", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) =>
    request(`/recipes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id) => request(`/recipes/${id}`, { method: "DELETE" }),
  toggleFavorite: (id) =>
    request(`/recipes/${id}/favorite`, { method: "PATCH" }),
};

const impl = USE_API ? remote : local;
export const getRecipes = impl.getAll;
export const getRecipeById = impl.getById;
export const createRecipe = impl.create;
export const updateRecipe = impl.update;
export const deleteRecipe = impl.remove;
export const toggleFavorite = impl.toggleFavorite;
