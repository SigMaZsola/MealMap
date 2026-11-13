import React from 'react'
import styles from "./Header.module.css"
import Recipes from './Buttons/Recipes'
import Chats from './Buttons/Chats'

const Header = () => {
  return (
    <div className={styles.header}>
        <Recipes/>
        <h2 className={styles.csini}>Let me cook!</h2>
        <Chats/>
    </div>
        

  )
}

export default Header