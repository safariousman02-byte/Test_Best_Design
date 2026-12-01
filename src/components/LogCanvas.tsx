import { useEffect, useRef, useState } from "react";
import styles from "./LogCanvas.module.css";
import { loadImages } from "../lib/loadImage";

const BARE_URL = "https://assets.uberdesigner.ai/easylog-rime/log-bare.webp";
const REVEAL_URL =
  "https://assets.uberdesigner.ai/easylog-rime/log-reveal.webp";

const FADE_TIME = 1.1;
const STEP_RATIO = 0.12;

type Stamp = { x: number; y: number; strength: number; born: number };

export default function LogCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clipBoxRef = useRef<HTMLDivElement>(null);
  const imageBoxRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);

  const [images, setImages] = useState<{
    bare: ImageBitmap;
    reveal: ImageBitmap;
  } | null>(null);

  // 1. Load images
  useEffect(() => {
    let active = true;
    loadImages([BARE_URL, REVEAL_URL])
      .then(([bare, reveal]) => {
        if (active) setImages({ bare, reveal });
      })
      .catch((err) => console.error("Failed to load logs", err));

    return () => {
      active = false;
    };
  }, []);

  // 2. Setup Canvas and Mask Logic
  useEffect(() => {
    const canvas = canvasRef.current;
    const clipBox = clipBoxRef.current;
    const imageBox = imageBoxRef.current;
    const probe = probeRef.current;
    if (!canvas || !clipBox || !imageBox || !probe || !images) return;

    const ctx = canvas.getContext("2d");
    const layerCtx = document.createElement("canvas").getContext("2d");
    const maskCtx = document.createElement("canvas").getContext("2d");
    if (!ctx || !layerCtx || !maskCtx) return;

    const dpr = Math.min(window.devicePixelRatio, 2);

    // Mask canvas at half resolution
    const maskCanvas = maskCtx.canvas;
    const layerCanvas = layerCtx.canvas;

    let brush: HTMLCanvasElement;
    let stamps: Stamp[] = [];
    let isTouch = window.matchMedia("(hover: none)").matches;

    let lastX = 0,
      lastY = 0;
    let travel = 0;
    let isInside = false;
    let lastMoveTime = 0;
    let lastRestStampTime = 0;
    let rafId: number;

    let heroW = 0,
      heroH = 0,
      x0 = 0,
      y0 = 0,
      w = 0,
      h = 0;
    let unit = 1;
    let radius = 240;
    let r = 120;

    const initDimensions = () => {
      const heroRect = canvas.parentElement!.getBoundingClientRect();
      heroW = heroRect.width;
      heroH = heroRect.height;

      canvas.width = heroW * dpr;
      canvas.height = heroH * dpr;
      canvas.style.width = `${heroW}px`;
      canvas.style.height = `${heroH}px`;

      layerCanvas.width = canvas.width;
      layerCanvas.height = canvas.height;

      maskCanvas.width = heroW * 0.5;
      maskCanvas.height = heroH * 0.5;

      const clipRect = clipBox.getBoundingClientRect();
      const imgRect = imageBox.getBoundingClientRect();

      x0 = imgRect.left - heroRect.left;
      y0 = imgRect.top - heroRect.top;
      w = imgRect.width;
      h = imgRect.height;

      unit = probe.getBoundingClientRect().width / 100;
      radius = 240 * unit;
      r = Math.round(radius * 0.5);

      isTouch = window.matchMedia("(hover: none)").matches;

      // Build brush sprite
      brush = document.createElement("canvas");
      brush.width = r * 2;
      brush.height = r * 2;
      const bCtx = brush.getContext("2d")!;
      const grad = bCtx.createRadialGradient(r, r, 0, r, r, r);
      grad.addColorStop(0, "rgba(0,0,0,1)");
      grad.addColorStop(0.45, "rgba(0,0,0,0.85)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      bCtx.fillStyle = grad;
      bCtx.fillRect(0, 0, r * 2, r * 2);

      // Keep clip box reference for mobile logic
      canvas.dataset.clipX = (clipRect.left - heroRect.left).toString();
      canvas.dataset.clipY = (clipRect.top - heroRect.top).toString();
      canvas.dataset.clipW = clipRect.width.toString();
      canvas.dataset.clipH = clipRect.height.toString();
    };

    const render = () => {
      if (heroW === 0 || heroH === 0) return;
      const now = performance.now() / 1000;

      // Handle resting cursor
      if (isInside && !isTouch && now - lastMoveTime > 0.05) {
        if (now - lastRestStampTime > 0.05) {
          stamps.push({ x: lastX, y: lastY, strength: 0.25, born: now });
          lastRestStampTime = now;
        }
      }

      // 1. Draw Mask
      maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);

      if (!isTouch) {
        stamps = stamps.filter((s) => {
          const alpha = s.strength * Math.exp(-(now - s.born) / FADE_TIME);
          if (alpha < 0.004) return false;
          maskCtx.globalAlpha = alpha;
          maskCtx.drawImage(brush, s.x * 0.5 - r, s.y * 0.5 - r);
          return true;
        });
        maskCtx.globalAlpha = 1;
      }

      // 2. Draw Layer
      layerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layerCtx.clearRect(0, 0, heroW, heroH);

      if (isTouch) {
        // Touch devices get full frost
        layerCtx.drawImage(images.reveal, x0, y0, w, h);
      } else {
        // Desktop gets masked frost
        layerCtx.drawImage(images.reveal, x0, y0, w, h);
        layerCtx.globalCompositeOperation = "destination-in";
        layerCtx.drawImage(maskCanvas, 0, 0, heroW, heroH);
        layerCtx.globalCompositeOperation = "source-over";
      }

      // 3. Compose on Main Canvas
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, heroW, heroH);

      // Mobile clip box
      if (window.innerWidth < 1024) {
        ctx.save();
        const cx = parseFloat(canvas.dataset.clipX || "0");
        const cy = parseFloat(canvas.dataset.clipY || "0");
        const cw = parseFloat(canvas.dataset.clipW || "0");
        const ch = parseFloat(canvas.dataset.clipH || "0");
        ctx.beginPath();
        ctx.rect(cx, cy, cw, ch);
        ctx.clip();
      }

      ctx.drawImage(images.bare, x0, y0, w, h);

      if (window.innerWidth < 1024) {
        ctx.restore();
      }

      // Draw the layer (masked frost) over the bare log
      ctx.setTransform(1, 0, 0, 1, 0, 0); // Reset transform for layer draw
      ctx.drawImage(layerCanvas, 0, 0);

      rafId = requestAnimationFrame(render);
    };

    // Event Listeners
    const onMove = (e: PointerEvent) => {
      if (isTouch) return;
      isInside = true;
      lastMoveTime = performance.now() / 1000;

      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      const dx = px - lastX;
      const dy = py - lastY;
      const dist = Math.hypot(dx, dy);
      const step = radius * STEP_RATIO;

      if (dist > 0) {
        for (let d = step - travel; d <= dist; d += step) {
          stamps.push({
            x: lastX + (dx * d) / dist,
            y: lastY + (dy * d) / dist,
            strength: 0.5,
            born: performance.now() / 1000,
          });
        }
        travel = (travel + dist) % step;
        lastX = px;
        lastY = py;
      }
    };

    const onEnter = (e: PointerEvent) => {
      if (isTouch) return;
      isInside = true;
      const rect = canvas.getBoundingClientRect();
      lastX = e.clientX - rect.left;
      lastY = e.clientY - rect.top;
      travel = 0;
    };

    const onLeave = (e: PointerEvent) => {
      if (isTouch) return;
      if (!e.relatedTarget) {
        isInside = false;
        stamps = [];
      }
    };

    // Init
    initDimensions();
    rafId = requestAnimationFrame(render);

    const observer = new ResizeObserver(() => {
      initDimensions();
    });
    observer.observe(canvas.parentElement!);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerenter", onEnter);
    window.addEventListener("pointerout", onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerenter", onEnter);
      window.removeEventListener("pointerout", onLeave);
    };
  }, [images]);

  return (
    <>
      <canvas ref={canvasRef} className={styles.canvas} />
      <div className={styles.clipBox} ref={clipBoxRef}>
        <div className={styles.imageBox} ref={imageBoxRef} />
      </div>
      <div className={styles.unitProbe} ref={probeRef} />
    </>
  );
}
