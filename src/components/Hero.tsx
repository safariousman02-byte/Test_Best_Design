import Nav from "./Nav";
import styles from "./Hero.module.css";
import { content } from "../content";
import LogCanvas from "./LogCanvas";

export default function Hero() {
  return (
    <main className={styles.hero}>
      <LogCanvas />
      <Nav />

      {/* Headline and Lead */}
      <header className={styles.topSection}>
        <h1 aria-label="Kept cold, kept whole." className={styles.headline}>
          <span aria-hidden="true" className={styles.line}>
            <span className={styles.serif}>{content.headline.line1}</span>
          </span>
          <span aria-hidden="true" className={styles.line}>
            <span className={styles.sans}>{content.headline.line2}</span>
          </span>
        </h1>
        <p className={styles.lead}>{content.lead}</p>
      </header>

      {/* Action Block */}
      <div className={styles.actionBlock}>
        <p className={styles.actionText}>{content.action}</p>
        <a href="#" className={styles.cta}>
          {content.cta}
        </a>
      </div>

      {/* Bottom Bar */}
      <div className={styles.bottomBar}>
        <div className={styles.scrollIndicator}>
          <div className={styles.arrowCircle}>↓</div>
          <span>{content.bottomText}</span>
        </div>
        <div>{content.temp}</div>
      </div>
    </main>
  );
}
