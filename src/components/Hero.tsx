import { useEffect, useRef } from "react";
import gsap from "gsap";
import Nav from "./Nav";
import LogCanvas from "./LogCanvas";
import styles from "./Hero.module.css";
import { content } from "../content";

const ZOOM_START = 2.6;
const PIXEL_START = 64;
const FONT_SERIF = 'italic 400 1em "Instrument Serif"';
const FONT_SANS_400 = '400 1em "Instrument Sans"';
const FONT_SANS_500 = '500 1em "Instrument Sans"';

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const counterRef = useRef<HTMLParagraphElement>(null);
  const counterNumRef = useRef<HTMLSpanElement>(null);

  // Shared state for the Canvas zoom
  const canvasStateRef = useRef({ zoom: ZOOM_START, pixel: PIXEL_START });

  useEffect(() => {
    const hero = heroRef.current;
    const counter = counterRef.current;
    const counterNum = counterNumRef.current;
    if (!hero || !counter || !counterNum) return;

    const fontPromise = Promise.all([
      document.fonts.load(FONT_SERIF),
      document.fonts.load(FONT_SANS_400),
      document.fonts.load(FONT_SANS_500),
    ]);

    const imagePromise = Promise.all([
      fetch("https://assets.uberdesigner.ai/easylog-rime/log-bare.webp")
        .then((r) => r.blob())
        .then(createImageBitmap),
      fetch("https://assets.uberdesigner.ai/easylog-rime/log-reveal.webp")
        .then((r) => r.blob())
        .then(createImageBitmap),
    ]);

    let active = true;
    const ctx = gsap.context(() => {
      const progressObj = { val: 0 };
      const updateCounter = gsap.quickTo(progressObj, "val", {
        duration: 0.4,
        ease: "power1.out",
        onUpdate: () => {
          if (counterNum) {
            const num = Math.round(progressObj.val * 100);
            counterNum.textContent = num
              .toString()
              .padStart(num === 100 ? 3 : 2, "0");
          }
        },
      });

      updateCounter(0.9);

      Promise.all([fontPromise, imagePromise]).then(() => {
        if (!active) return;
        updateCounter(1);

        const tl = gsap.timeline();

        // M1: Preloader
        tl.to(
          progressObj,
          {
            val: 1,
            duration: 0.8,
            ease: "power1.out",
            onUpdate: () => {
              if (counterNum) {
                const num = Math.round(progressObj.val * 100);
                counterNum.textContent = num
                  .toString()
                  .padStart(num === 100 ? 3 : 2, "0");
              }
            },
          },
          0,
        );

        tl.to(
          canvasStateRef.current,
          { zoom: 1, duration: 0.9, ease: "expo.out" },
          0,
        );
        tl.to(
          canvasStateRef.current,
          { pixel: 1, duration: 1.0, ease: "none" },
          0,
        );
        tl.to(counter, { opacity: 0, duration: 0.4, ease: "power1.in" }, 0.85);

        // M2: Reveal Sequence
        tl.fromTo(
          ".nav-target",
          { opacity: 0, filter: "blur(8px)" },
          {
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.5,
            ease: "power2.out",
            clearProps: "filter",
          },
          1.0,
        );

        tl.fromTo(
          ".headline-char",
          { opacity: 0, filter: "blur(18px)", xPercent: -30 },
          {
            opacity: 1,
            filter: "blur(0px)",
            xPercent: 0,
            duration: 0.8,
            ease: "power2.out",
            stagger: 0.035,
            clearProps: "filter,transform",
          },
          1.3,
        );

        tl.fromTo(
          ".lead-text",
          { opacity: 0, filter: "blur(10px)" },
          {
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.6,
            ease: "power2.out",
            clearProps: "filter",
          },
          2.1,
        );

        tl.fromTo(
          ".bottom-bar",
          { opacity: 0, filter: "blur(10px)" },
          {
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.6,
            ease: "power2.out",
            clearProps: "filter",
          },
          2.5,
        );

        tl.fromTo(
          ".action-text",
          { opacity: 0, filter: "blur(10px)" },
          {
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.6,
            ease: "power2.out",
            clearProps: "filter",
          },
          2.7,
        );

        tl.fromTo(
          ".cta-button",
          { opacity: 0, filter: "blur(10px)" },
          {
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.6,
            ease: "power2.out",
            clearProps: "filter",
          },
          2.85,
        );
      });
    }, hero);

    return () => {
      active = false;
      ctx.revert();
    };
  }, []);

  // Helper to split "Kept cold," into individual spans for the animation
  const splitChars = (text: string) => {
    return text.split("").map((char, i) => (
      <span
        key={i}
        className="headline-char"
        style={{ display: "inline-block", whiteSpace: "pre" }}
      >
        {char}
      </span>
    ));
  };

  return (
    <main className={styles.hero} ref={heroRef}>
      <LogCanvas zoomState={canvasStateRef} />
      <Nav />

      <p className={styles.counter} ref={counterRef}>
        <span ref={counterNumRef}>00</span>
        <span className={styles.percent}>%</span>
      </p>

      <header className={styles.topSection}>
        <h1 aria-label="Kept cold, kept whole." className={styles.headline}>
          <span aria-hidden="true" className={styles.line}>
            <span className={styles.serif}>
              {splitChars(content.headline.line1)}
            </span>
          </span>
          <span aria-hidden="true" className={styles.line}>
            <span className={styles.sans}>
              {splitChars(content.headline.line2)}
            </span>
          </span>
        </h1>
        <p className={`${styles.lead} lead-text`}>{content.lead}</p>
      </header>

      <div className={styles.actionBlock}>
        <p className={`${styles.actionText} action-text`}>{content.action}</p>
        <a href="#" className={`${styles.cta} cta-button`}>
          {content.cta}
        </a>
      </div>

      <div className={`${styles.bottomBar} bottom-bar`}>
        <div className={styles.scrollIndicator}>
          <div className={styles.arrowCircle}>↓</div>
          <span>{content.bottomText}</span>
        </div>
        <div>{content.temp}</div>
      </div>
    </main>
  );
}
