export interface RecipeFilters {
  area: string;
  category: string;
  ingredient: string;
  allergies: string[];
}

export interface Meal {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  strCategory: string;
  strArea: string;
  strInstructions: string;
  [key: string]: string;
}
