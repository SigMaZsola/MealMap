
import { useEffect, useState } from "react";
import styles from './RecipeCardContainer.module.css'
import type { Meal, RecipeFilters } from './recipeTypes'

interface MealSummary {
  idMeal: string;
}

async function fetchRandomMeals(): Promise<Meal[]> {
  const results = await Promise.all(
    Array.from({ length: 10 }, async () => {
      const response = await fetch(
        "https://www.themealdb.com/api/json/v1/1/random.php"
      );
      if (!response.ok) {
        throw new Error(`Recipe request failed: ${response.status}`);
      }

      const data: { meals?: Meal[] | null } = await response.json();
      return data.meals?.[0] ?? null;
    })
  );

  return results.filter((meal): meal is Meal => meal !== null);
}

async function fetchMealDetails(ids: string[]): Promise<Meal[]> {
  const meals: (Meal | null)[] = Array.from({ length: ids.length }, () => null)
  let nextIndex = 0

  await Promise.all(Array.from({ length: Math.min(8, ids.length) }, async () => {
    while (nextIndex < ids.length) {
      const index = nextIndex++
      const response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(ids[index])}`
      )
      if (!response.ok) {
        throw new Error(`Recipe request failed: ${response.status}`)
      }

      const data: { meals?: Meal[] | null } = await response.json()
      meals[index] = data.meals?.[0] ?? null
    }
  }))

  return meals.filter((meal): meal is Meal => meal !== null)
}

async function fetchFilteredMeals(filters: RecipeFilters): Promise<Meal[]> {
  const selectedFilters = [
    filters.area ? { key: 'a', value: filters.area } : null,
    filters.category ? { key: 'c', value: filters.category } : null,
    filters.ingredient ? { key: 'i', value: filters.ingredient } : null,
  ].filter((filter): filter is { key: string; value: string } => filter !== null)

  let meals: Meal[]
  if (selectedFilters.length === 0) {
    meals = await fetchRandomMeals()
  } else {
    const filterResults = await Promise.all(selectedFilters.map(async ({ key, value }) => {
      const response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/filter.php?${key}=${encodeURIComponent(value)}`
      )
      if (!response.ok) {
        throw new Error(`Recipe filter request failed: ${response.status}`)
      }

      const data: { meals?: MealSummary[] | null } = await response.json()
      return data.meals ?? []
    }))

    const [firstResult, ...otherResults] = filterResults
    const matchingIds = firstResult
      .filter(({ idMeal }) => otherResults.every((result) =>
        result.some((meal) => meal.idMeal === idMeal)
      ))
      .map(({ idMeal }) => idMeal)

    meals = await fetchMealDetails(matchingIds)
  }

  if (filters.allergies.length === 0) return meals

  return meals.filter((meal) => {
    const ingredients = Array.from({ length: 20 }, (_, index) =>
      meal[`strIngredient${index + 1}`]?.trim().toLocaleLowerCase() ?? ''
    )
    return !filters.allergies.some((allergy) =>
      ingredients.some((ingredient) => ingredient.includes(allergy))
    )
  })
}

interface RecipeCardContainerProps {
  filters: RecipeFilters | null;
}

const RecipeCardContainer = ({ filters }: RecipeCardContainerProps) => {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let active = true;

    setLoading(true)
    setError(null)

    const loadMeals = filters ? fetchFilteredMeals(filters) : fetchRandomMeals()
    loadMeals
      .then((recipes) => {
        if (active) setMeals(recipes);
      })
      .catch((error: unknown) => {
        console.error("Recipe loading error:", error);
        if (active) setError("Could not load recipes. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters, retry]);

  if (loading) return <p>Loading recipe...</p>;
  if (error) {
    return (
      <>
        <p>{error}</p>
        <button onClick={() => setRetry((current) => current + 1)}>Try again</button>
      </>
    );
  }
  if (meals.length === 0) {
    return (
      <>
        <p>No recipes found.</p>
        <button onClick={() => setRetry((current) => current + 1)}>Try again</button>
      </>
    );
  }

  return (
    <div>
      <div
        className={styles.container}
      >
        {meals.map((meal, mealIndex) => {
          const ingredients = Array.from({ length: 20 }, (_, i) => {
            const ingredient = meal[`strIngredient${i + 1}`]?.trim();
            const amount = meal[`strMeasure${i + 1}`]?.trim();

            return ingredient ? { ingredient, amount } : null;
          }).filter((item) => item !== null);

          return (
            <div className={styles.card} key={`${meal.idMeal}-${mealIndex}`}>
              
              <img
                className={styles.image}
                src={meal.strMealThumb}
                alt={meal.strMeal}
              />
              <div className={styles.details}>
                <div className={styles.number}><i><b>#{mealIndex+1}</b></i></div>
                <h2>{meal.strMeal}</h2>
                <p>{meal.strCategory} | {meal.strArea}</p>
                <h3>Ingredients</h3>
                {ingredients.map((item, index) => (
                  <div key={`${meal.idMeal}-${index}`}>
                    {item.ingredient} - {item.amount}
                  </div>
                ))}
                {/* <h3>Instructions</h3>
                <p>{meal.strInstructions}</p> */}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
export default RecipeCardContainer