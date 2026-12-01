import { useEffect, useRef } from "react";
import styles from "./Cursor.module.css";

export default function Cursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    // Check for touch device
    if (window.matchMedia("(hover: none)").matches) return;

    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;
    let isVisible = false;
    let lastTime = performance.now();
    let rafId: number;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      // First time it moves, snap it to the position so it doesn't fly in from 0,0
      if (!isVisible) {
        cursorX = mouseX;
        cursorY = mouseY;
        cursor.style.opacity = "1";
        isVisible = true;
      }
    };

    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        cursor.style.opacity = "0";
        isVisible = false;
      }
    };

    const render = (time: number) => {
      // Frame-rate independent easing (30% distance per 60fps frame)
      const dt = time - lastTime;
      lastTime = time;

      const k = 1 - Math.pow(0.7, dt / 16.67);

      cursorX += (mouseX - cursorX) * k;
      cursorY += (mouseY - cursorY) * k;

      // Use transform for better performance
      cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseout", onLeave);
    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseout", onLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return <div ref={cursorRef} className={styles.cursor} />;
}
