import { useEffect, useRef, useState } from "react";
import styles from "./LogCanvas.module.css";

const BARE_URL = "https://assets.uberdesigner.ai/easylog-rime/log-bare.webp";

export default function LogCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clipBoxRef = useRef<HTMLDivElement>(null);
  const imageBoxRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);

  const [bareImg, setBareImg] = useState<ImageBitmap | null>(null);

  // 1. Load the image
  useEffect(() => {
    let active = true;
    fetch(BARE_URL)
      .then((res) => res.blob())
      .then((blob) => createImageBitmap(blob))
      .then((img) => {
        if (active) setBareImg(img);
      })
      .catch((err) => console.error("Failed to load bare log", err));

    return () => {
      active = false;
    };
  }, []);

  // 2. Setup Canvas and ResizeObserver
  useEffect(() => {
    const canvas = canvasRef.current;
    const clipBox = clipBoxRef.current;
    const imageBox = imageBoxRef.current;
    if (!canvas || !clipBox || !imageBox || !bareImg) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio, 2);

    const draw = () => {
      // Get dimensions of the hero
      const heroRect = canvas.parentElement?.getBoundingClientRect();
      if (!heroRect || heroRect.width === 0 || heroRect.height === 0) return;

      // Set canvas physical size
      canvas.width = heroRect.width * dpr;
      canvas.height = heroRect.height * dpr;
      canvas.style.width = `${heroRect.width}px`;
      canvas.style.height = `${heroRect.height}px`;

      // Get the log's target rectangle from the hidden CSS boxes
      const clipRect = clipBox.getBoundingClientRect();
      const imgRect = imageBox.getBoundingClientRect();

      // Calculate x, y relative to the hero
      const x0 = imgRect.left - heroRect.left;
      const y0 = imgRect.top - heroRect.top;
      const w = imgRect.width;
      const h = imgRect.height;

      // Draw
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, heroRect.width, heroRect.height);

      // Apply clip box (for mobile)
      ctx.save();
      ctx.beginPath();
      ctx.rect(
        clipRect.left - heroRect.left,
        clipRect.top - heroRect.top,
        clipRect.width,
        clipRect.height,
      );
      ctx.clip();

      // Draw the bare log
      ctx.drawImage(bareImg, x0, y0, w, h);
      ctx.restore();
    };

    // Initial draw
    draw();

    // Re-draw on resize
    const observer = new ResizeObserver(() => draw());
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    return () => observer.disconnect();
  }, [bareImg]);

  return (
    <>
      <canvas ref={canvasRef} className={styles.canvas} />

      {/* Hidden layout boxes to measure against */}
      <div className={styles.clipBox} ref={clipBoxRef}>
        <div className={styles.imageBox} ref={imageBoxRef} />
      </div>
      <div className={styles.unitProbe} ref={probeRef} />
    </>
  );
}
