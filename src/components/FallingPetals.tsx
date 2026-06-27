import { useEffect, useRef } from 'react';

interface Petal {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  angle: number;
  spin: number;
  flip: number;
  flipSpeed: number;
  sway: number;
  swaySpeed: number;
  swayAmount: number;
  opacity: number;
  blur: number;
  type: number;
  depth: 'fore' | 'mid' | 'back';
}

export default function FallingPetals() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let petals: Petal[] = [];
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Create a new petal
    const createPetal = (initY = false): Petal => {
      const depthRand = Math.random();
      let depth: 'fore' | 'mid' | 'back' = 'mid';
      let size = 0.5 + Math.random() * 0.6; // size multiplier
      let blur = 0;
      let opacity = 0.75 + Math.random() * 0.25;
      let speedY = 0.7 + Math.random() * 0.8;

      if (depthRand < 0.3) {
        depth = 'back';
        size = 0.25 + Math.random() * 0.25;
        blur = 1.2;
        opacity = 0.35 + Math.random() * 0.25;
        speedY = 0.3 + Math.random() * 0.4;
      } else if (depthRand > 0.88) {
        depth = 'fore';
        size = 1.2 + Math.random() * 0.4;
        blur = 2.5;
        opacity = 0.8 + Math.random() * 0.2;
        speedY = 1.4 + Math.random() * 0.8;
      }

      return {
        x: Math.random() * width,
        y: initY ? Math.random() * height : -40 - Math.random() * 80,
        size,
        speedY,
        speedX: -0.15 + Math.random() * 0.3, // base drift
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.015,
        flip: Math.random() * Math.PI,
        flipSpeed: 0.008 + Math.random() * 0.02,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.004 + Math.random() * 0.012,
        swayAmount: 0.4 + Math.random() * 1.2,
        opacity,
        blur,
        type: Math.floor(Math.random() * 3),
        depth,
      };
    };

    // Initialize petals array - increased count to ensure beautiful density across the complete page
    const petalCount = Math.min(65, Math.floor((width * height) / 24000) + 20);
    petals = Array.from({ length: petalCount }, () => createPetal(true));

    // Resize handler
    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Track scroll to apply relative physics (making petals float in 3D-space over scrolled page)
    let lastScrollY = window.scrollY;

    // Draw single daisy petal
    const drawPetal = (
      pCtx: CanvasRenderingContext2D,
      x: number,
      y: number,
      scaleX: number,
      scaleY: number,
      angle: number,
      opacity: number,
      type: number
    ) => {
      pCtx.save();
      pCtx.translate(x, y);
      pCtx.rotate(angle);
      pCtx.scale(scaleX, scaleY);
      pCtx.globalAlpha = opacity;

      // Add a subtle organic drop shadow to make them stand out elegantly on both light and dark backgrounds
      pCtx.shadowColor = 'rgba(42, 59, 46, 0.12)';
      pCtx.shadowBlur = 6;
      pCtx.shadowOffsetX = 1;
      pCtx.shadowOffsetY = 3;

      pCtx.beginPath();
      pCtx.moveTo(0, 0); // Base of petal
      
      // Draw standard curved/organic daisy petal silhouettes
      if (type === 0) {
        pCtx.bezierCurveTo(-4, -8, -7, -22, -2, -32);
        pCtx.bezierCurveTo(-1, -35, 1, -35, 2, -32);
        pCtx.bezierCurveTo(7, -22, 4, -8, 0, 0);
      } else if (type === 1) {
        pCtx.bezierCurveTo(-3, -6, -5, -18, -1, -26);
        pCtx.bezierCurveTo(0, -28, 1, -28, 2, -26);
        pCtx.bezierCurveTo(5, -18, 3, -6, 0, 0);
      } else {
        pCtx.bezierCurveTo(-5, -10, -8, -25, -3, -35);
        pCtx.bezierCurveTo(-1, -38, 1, -38, 3, -35);
        pCtx.bezierCurveTo(8, -25, 5, -10, 0, 0);
      }
      pCtx.closePath();

      // Botanical Marguerite aesthetic gradient: soft light yellow base into pure elegant white
      const grad = pCtx.createLinearGradient(0, 0, 0, -32);
      grad.addColorStop(0, 'rgba(238, 228, 185, 0.95)'); // soft warm cream yellow base
      grad.addColorStop(0.18, 'rgba(252, 249, 240, 0.98)'); // natural ivory
      grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.99)');  // radiant white
      grad.addColorStop(1, 'rgba(250, 248, 242, 0.95)');    // delicate translucent tip

      pCtx.fillStyle = grad;
      pCtx.fill();

      // Subtle botanical center crease line (turn off shadow for drawing crease)
      pCtx.shadowColor = 'transparent';
      pCtx.beginPath();
      pCtx.moveTo(0, 0);
      pCtx.lineTo(0, -28);
      pCtx.strokeStyle = 'rgba(205, 198, 182, 0.35)';
      pCtx.lineWidth = 0.5;
      pCtx.stroke();

      pCtx.restore();
    };

    // Animation Loop
    const tick = () => {
      // Calculate scroll velocity
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;

      ctx.clearRect(0, 0, width, height);

      // We group petals by depth to apply filters in groups (optional but cleaner rendering)
      // Standard canvas filter support is great. We can apply pCtx.filter = 'blur(Xpx)' or draw manually.
      // To ensure maximum browser compatibility and raw performance, we draw grouped by depth
      const sortedPetals = [...petals].sort((a, b) => {
        const order = { back: 0, mid: 1, fore: 2 };
        return order[a.depth] - order[b.depth];
      });

      let currentBlur = -1;

      for (let i = 0; i < sortedPetals.length; i++) {
        const p = sortedPetals[i];

        // 1. Physics update
        // Falling and horizontal sway
        p.sway += p.swaySpeed;
        const currentSway = Math.sin(p.sway) * p.swayAmount;
        
        // Horizontal position with wind base + temporary sway
        p.x += p.speedX + currentSway * 0.15;

        // Vertical position with base speed
        p.y += p.speedY;

        // Flutter/3D Spin calculations
        p.angle += p.spin;
        p.flip += p.flipSpeed;
        
        // Simulating 3D flutter: scaling factors
        const scaleX = p.size * (0.8 + Math.sin(p.flip) * 0.2);
        const scaleY = p.size * Math.cos(p.flip);

        // Responsive Scroll Parallax Effect
        // When user scrolls, petals shift upwards or downwards to mimic floating inside the webpage
        if (Math.abs(scrollDelta) > 0.1) {
          let depthFactor = 0.3; // 'mid' default
          if (p.depth === 'back') depthFactor = 0.12;
          if (p.depth === 'fore') depthFactor = 0.55;
          p.y -= scrollDelta * depthFactor;
        }

        // Boundary checks
        if (p.y > height + 60 || p.x < -60 || p.x > width + 60) {
          // Recycle petal to the top
          Object.assign(p, createPetal(false));
        } else if (p.y < -100) {
          // If scrolled upwards fast, recycle petal to the bottom
          p.y = height + 40;
          p.x = Math.random() * width;
        }

        // 2. Draw
        if (p.blur !== currentBlur) {
          ctx.filter = p.blur > 0 ? `blur(${p.blur}px)` : 'none';
          currentBlur = p.blur;
        }

        drawPetal(ctx, p.x, p.y, scaleX, scaleY, p.angle, p.opacity, p.type);
      }

      ctx.filter = 'none'; // reset filter
      animationFrameId = requestAnimationFrame(tick);
    };

    tick();

    // Clean up
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none w-full h-full"
      style={{ mixBlendMode: 'normal', zIndex: 99999 }}
    />
  );
}
