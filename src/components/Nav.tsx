import { content } from "../content";
import styles from "./Nav.module.css";

export default function Nav() {
  return (
    <nav className={`${styles.nav} nav-target`}>
      <a href="#" className={styles.brand}>
        {content.brand}
      </a>

      <div className={styles.pill}>
        {content.navLinks.map((link) => (
          <a key={link.label} href={link.href} className={styles.link}>
            {link.label}
          </a>
        ))}
      </div>

      <button className={styles.menu}>{content.menuLabel}</button>
    </nav>
  );
}
