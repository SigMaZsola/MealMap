
import styles from "./Header.module.css"

interface HeaderProps {
  onBookClick: () => void
}

const Header = ({ onBookClick }: HeaderProps) => {
  return (
    <div className={styles.header}>
        <button
          type="button"
          className={styles.bookIcon}
          aria-label="Show Top 10 recipes"
          onClick={onBookClick}
        />
        <h2 className={styles.csini}>Let me cook!</h2>
        <div className={styles.chatIcon} aria-hidden="true" />
    </div>
  )
}

export default Header