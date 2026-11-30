
import { useState } from 'react'
import styles from './MainContainer.module.css'
import Header from './Header'
import Footer from './Footer'
import FIlter from './FIlter'
import RecipeCardContainer from './Recipe/RecipeCardContainer'

const MainContainer = () => {
  const [activePage, setActivePage] = useState<'top10' | 'filter'>('top10')

  return (
    <div className={styles.mainContainer}>
      <Header onBookClick={() => setActivePage('top10')} />
      <main className={styles.pageContent}>
        <div className={activePage === 'top10' ? styles.visiblePage : styles.hiddenPage}>
          <RecipeCardContainer />
        </div>
        <div className={activePage === 'filter' ? styles.visiblePage : styles.hiddenPage}>
          <FIlter />
        </div>
      </main>
      <Footer onFilterClick={() => setActivePage('filter')} />
    </div>
  )
}

export default MainContainer