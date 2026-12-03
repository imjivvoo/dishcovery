const stamp = "2026-11-24T10:00:00.000Z";
const base = {
  imageUrl: "",
  isFavorite: false,
  createdAt: stamp,
  updatedAt: stamp,
};

export const seedRecipes = [
  {
    ...base,
    id: "r_1",
    title: "Fluffy Pancakes",
    description: "Soft and fluffy breakfast pancakes.",
    category: "Breakfast",
    prepTime: 10,
    cookTime: 15,
    servings: 4,
    ingredients: [
      { name: "Flour", quantity: "200", unit: "g" },
      { name: "Milk", quantity: "300", unit: "ml" },
      { name: "Eggs", quantity: "2", unit: "" },
    ],
    steps: [
      { text: "Mix the dry ingredients in a bowl." },
      { text: "Add the milk and eggs, then whisk until smooth." },
      { text: "Cook on a hot pan until golden on both sides." },
    ],
  },
  {
    ...base,
    id: "r_2",
    title: "Chicken Caesar Salad",
    description: "A fresh and filling lunch salad.",
    category: "Lunch",
    prepTime: 15,
    cookTime: 10,
    servings: 2,
    ingredients: [
      { name: "Chicken breast", quantity: "2", unit: "" },
      { name: "Romaine lettuce", quantity: "1", unit: "head" },
      { name: "Parmesan", quantity: "50", unit: "g" },
    ],
    steps: [
      { text: "Grill the chicken until cooked through." },
      { text: "Chop the lettuce and slice the chicken." },
      { text: "Toss everything with dressing and parmesan." },
    ],
  },
  {
    ...base,
    id: "r_3",
    title: "Chocolate Brownies",
    description: "Rich, fudgy chocolate brownies.",
    category: "Dessert",
    prepTime: 15,
    cookTime: 25,
    servings: 8,
    ingredients: [
      { name: "Dark chocolate", quantity: "200", unit: "g" },
      { name: "Butter", quantity: "150", unit: "g" },
      { name: "Sugar", quantity: "150", unit: "g" },
      { name: "Eggs", quantity: "3", unit: "" },
    ],
    steps: [
      { text: "Melt the chocolate and butter together." },
      { text: "Stir in the sugar and eggs." },
      { text: "Bake at 180°C for about 25 minutes." },
    ],
  },
  {
    ...base,
    id: "r_4",
    title: "Spaghetti Bolognese",
    description: "Classic slow-simmered meat sauce.",
    category: "Dinner",
    prepTime: 15,
    cookTime: 45,
    servings: 4,
    ingredients: [
      { name: "Spaghetti", quantity: "400", unit: "g" },
      { name: "Ground beef", quantity: "500", unit: "g" },
      { name: "Tomato", quantity: "4", unit: "" },
      { name: "Onion", quantity: "1", unit: "" },
    ],
    steps: [
      { text: "Fry the onion, then brown the beef." },
      { text: "Add chopped tomatoes and simmer for 30 minutes." },
      { text: "Boil the spaghetti and serve with the sauce." },
    ],
  },
];
