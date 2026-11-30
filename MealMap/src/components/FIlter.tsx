import { useEffect, useState, type FormEvent } from 'react'
import styles from './Filter.module.css'
import type { RecipeFilters } from './Recipe/recipeTypes'

interface FilterOptions {
  categories: string[];
  areas: string[];
  ingredients: string[];
}

interface FilterProps {
  onSearch: (filters: RecipeFilters) => void;
}

const listUrl = 'https://www.themealdb.com/api/json/v1/1/list.php'

async function fetchFilterOptions(): Promise<FilterOptions> {
  const [categoriesResponse, areasResponse, ingredientsResponse] = await Promise.all([
    fetch(`${listUrl}?c=list`),
    fetch(`${listUrl}?a=list`),
    fetch(`${listUrl}?i=list`),
  ])

  if (!categoriesResponse.ok || !areasResponse.ok || !ingredientsResponse.ok) {
    throw new Error('Could not load filter options.')
  }

  const [categories, areas, ingredients] = await Promise.all([
    categoriesResponse.json() as Promise<{ meals?: { strCategory: string }[] | null }>,
    areasResponse.json() as Promise<{ meals?: { strArea: string }[] | null }>,
    ingredientsResponse.json() as Promise<{ meals?: { strIngredient: string }[] | null }>,
  ])

  return {
    categories: categories.meals?.map(({ strCategory }) => strCategory) ?? [],
    areas: areas.meals?.map(({ strArea }) => strArea) ?? [],
    ingredients: ingredients.meals?.map(({ strIngredient }) => strIngredient) ?? [],
  }
}

const FIlter = ({ onSearch }: FilterProps) => {
  const [options, setOptions] = useState<FilterOptions>({
    categories: [],
    areas: [],
    ingredients: [],
  })
  const [area, setArea] = useState('')
  const [category, setCategory] = useState('')
  const [ingredient, setIngredient] = useState('')
  const [allergies, setAllergies] = useState('')
  const [loadingOptions, setLoadingOptions] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    fetchFilterOptions()
      .then((filterOptions) => {
        if (active) setOptions(filterOptions)
      })
      .catch((fetchError: unknown) => {
        console.error('Filter options loading error:', fetchError)
        if (active) setError('Could not load filter options. Please try again.')
      })
      .finally(() => {
        if (active) setLoadingOptions(false)
      })

    return () => {
      active = false
    }
  }, [])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch({
      area,
      category,
      ingredient,
      allergies: allergies
        .split(',')
        .map((allergy) => allergy.trim().toLocaleLowerCase())
        .filter(Boolean),
    })
  }

  return (
    <form className={styles.filter} onSubmit={handleSubmit}>
      <label className={styles.field}>
        Nationality
        <select value={area} onChange={(event) => setArea(event.target.value)} disabled={loadingOptions}>
          <option value="">Any nationality</option>
          {options.areas.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>

      <label className={styles.field}>
        Course
        <select value={category} onChange={(event) => setCategory(event.target.value)} disabled={loadingOptions}>
          <option value="">Any course</option>
          {options.categories.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>

      <label className={styles.field}>
        Ingredient
        <select value={ingredient} onChange={(event) => setIngredient(event.target.value)} disabled={loadingOptions}>
          <option value="">Any ingredient</option>
          {options.ingredients.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>

      <label className={styles.field}>
        Allergies <span className={styles.hint}>(comma-separated)</span>
        <input
          type="text"
          value={allergies}
          onChange={(event) => setAllergies(event.target.value)}
          placeholder="e.g. milk, peanuts"
        />
      </label>

      {error && <p className={styles.error} role="alert">{error}</p>}
      {loadingOptions && <p className={styles.status}>Loading filter options...</p>}
      <button className={styles.searchbtn} type="submit" disabled={loadingOptions}>
        Search Filters
      </button>
    </form>
  )
}

export default FIlter