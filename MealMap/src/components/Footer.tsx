import React from 'react'
import style from './Footer.module.css'

const Footer = () => {
  return (
    <div className={style.footer}>
        <div className={style.search}></div>
        <div className={style.mypan}></div>
        <div className={style.mealmap}></div>
    </div>
  )
}

export default Footer