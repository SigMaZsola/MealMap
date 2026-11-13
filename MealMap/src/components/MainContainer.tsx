import React from 'react'
import styles from './MainContainer.module.css'
import Header from './Header'

const MainContainer = () => {
  return (
    <div className={styles.mainContainer}>
        <Header/>
    </div>
  )
}

export default MainContainer