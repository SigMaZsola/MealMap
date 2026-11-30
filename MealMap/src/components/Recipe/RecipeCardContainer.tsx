
import { useEffect, useState } from "react";
import styles from './RecipeCardContainer.module.css'

interface Meal {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  strCategory: string;
  strArea: string;
  strInstructions: string;
  [key: string]: string;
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

const RecipeCardContainer = () => {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function getRecipes() {
    setLoading(true);
    setError(null);

    try {
      setMeals(await fetchRandomMeals());
    } catch (error) {
      console.error("Recipe loading error:", error);
      setError("Could not load recipes. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    fetchRandomMeals()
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
  }, []);

  if (loading) return <p>Loading recipe...</p>;
  if (error) {
    return (
      <>
        <p>{error}</p>
        <button onClick={getRecipes}>Try again</button>
      </>
    );
  }
  if (meals.length === 0) {
    return (
      <>
        <p>No recipes found.</p>
        <button onClick={getRecipes}>Try again</button>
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