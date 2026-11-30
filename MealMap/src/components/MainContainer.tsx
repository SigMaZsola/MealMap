import React from 'react'
import styles from './MainContainer.module.css'
import Header from './Header'
import Footer from './Footer'

const MainContainer = () => {
  return (
    <>
    <div className={styles.mainContainer}>
        <Header/>
        
        <Footer/>
    </div>
    </>
  )
}

export default MainContainer