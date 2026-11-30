
import style from './Footer.module.css'

interface FooterProps {
  onFilterClick: () => void
}

const Footer = ({ onFilterClick }: FooterProps) => {
  return (
    <div className={style.footer}>
        <button
          type="button"
          className={style.search}
          aria-label="Open filters"
          onClick={onFilterClick}
        />
        <div className={style.mypan}></div>
        <div className={style.mealmap}></div>
    </div>
  )
}

export default Footer