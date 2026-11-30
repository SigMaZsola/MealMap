import React from 'react'
import styles from './MainContainer.module.css'
import Header from './Header'
import Footer from './Footer'
import RecipeCardContainer from './Recipe/RecipeCardContainer'

const MainContainer = () => {
  return (
    <>
    <div className={styles.mainContainer}>
        <Header/>
        <RecipeCardContainer/>
        <Footer/>
    </div>
    </>
  )
}

export default MainContainer