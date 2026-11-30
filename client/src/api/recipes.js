
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

// Send an HTTP request to the backend API
async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    cache: "no-store",
    headers: {
        "Content-Type": "application/json",
        ...options.headers,
    },
    });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.error || data?.message || `Request failed: ${response.status}`
    );
  }

  return data;
}

// Get all recipes
export function getRecipes() {
  return request("/recipes");
}

// Get one recipe by ID
export function getRecipeById(id) {
  return request(`/recipes/${id}`);
}

// Create a new recipe
export function createRecipe(recipe) {
  return request("/recipes", {
    method: "POST",
    body: JSON.stringify(recipe),
  });
}

// Update an existing recipe
export function updateRecipe(id, recipe) {
  return request(`/recipes/${id}`, {
    method: "PUT",
    body: JSON.stringify(recipe),
  });
}

// Delete a recipe
export function deleteRecipe(id) {
  return request(`/recipes/${id}`, {
    method: "DELETE",
  });
}
