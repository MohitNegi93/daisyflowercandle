import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface Ripple {
  id: number;
  x: number;
  y: number;
}

export default function CustomCursor() {
  const mainDotRef = useRef<HTMLDivElement>(null);
  const outerRingRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [isVisible, setIsVisible] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const isVisibleRef = useRef(false);

  // Track cursor coordinates
  useEffect(() => {
    // 1. Detect touch screen / mobile devices
    const checkTouchDevice = () => {
      const match = window.matchMedia('(pointer: coarse)').matches || 
                    'ontouchstart' in window || 
                    navigator.maxTouchPoints > 0;
      setIsTouchDevice(match);
    };
    checkTouchDevice();

    if (isTouchDevice) return;

    // 2. Hide default system cursor on desktop inside body
    const styleEl = document.createElement('style');
    styleEl.innerHTML = `
      @media (pointer: fine) {
        body, a, button, select, input, textarea, [role="button"], .clickable {
          cursor: none !important;
        }
      }
    `;
    document.head.appendChild(styleEl);

    // 3. Coordinate variables
    const targets = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    // GSAP quickTo functions for elite GPU-accelerated motion interpolation
    // Dot follows immediately with almost zero latency
    const dotX = gsap.quickTo(mainDotRef.current, 'x', { duration: 0.02, ease: 'power2.out' });
    const dotY = gsap.quickTo(mainDotRef.current, 'y', { duration: 0.02, ease: 'power2.out' });
    
    // Outer ring has a tiny buttery smooth elastic delay (duration 0.14) for a premium interactive look
    const ringX = gsap.quickTo(outerRingRef.current, 'x', { duration: 0.14, ease: 'power3.out' });
    const ringY = gsap.quickTo(outerRingRef.current, 'y', { duration: 0.14, ease: 'power3.out' });

    // Handle mouse movement
    const onMouseMove = (e: MouseEvent) => {
      targets.x = e.clientX;
      targets.y = e.clientY;

      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        setIsVisible(true);
      }

      // Instantly interpolate dot and ring with offset correction to center them
      // Central dot is 8px wide (offset -4px)
      dotX(targets.x - 4);
      dotY(targets.y - 4);

      // Outer ring is 44px wide (offset -22px)
      ringX(targets.x - 22);
      ringY(targets.y - 22);
    };

    // Handle mouse leaving viewport
    const onMouseLeaveViewport = () => {
      isVisibleRef.current = false;
      setIsVisible(false);
    };

    // Handle interaction (hover) transitions on interactive elements
    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Check if target or parent is interactive
      const isInteractive = 
        target.tagName === 'A' || 
        target.tagName === 'BUTTON' || 
        target.tagName === 'VIDEO' ||
        target.closest('a') !== null || 
        target.closest('button') !== null ||
        target.closest('.clickable') !== null ||
        target.classList.contains('cursor-pointer') ||
        target.closest('.cursor-pointer') !== null;

      setIsHovered(!!isInteractive);
    };

    // Handle clicks
    const onMouseDown = (e: MouseEvent) => {
      setIsClicking(true);

      // Spawn a beautiful ripple wave at click point
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev, { id, x: e.clientX, y: e.clientY }]);

      // Automatically prune ripples after animation completes
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 800);
    };

    const onMouseUp = () => {
      setIsClicking(false);
    };

    // Add event listeners
    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseleave', onMouseLeaveViewport);
    window.addEventListener('mouseover', onMouseOver);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeaveViewport);
      window.removeEventListener('mouseover', onMouseOver);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      styleEl.remove();
    };
  }, [isTouchDevice]);

  if (isTouchDevice) return null;

  return (
    <>
      {/* 1. Core Pointer Dot */}
      <div
        ref={mainDotRef}
        className="fixed top-0 left-0 w-2 h-2 rounded-full pointer-events-none transition-[background-color,scale,opacity] duration-300"
        style={{
          transform: 'translate3d(0, 0, 0)',
          backgroundColor: isHovered ? '#FFFFFF' : '#2A3B2E',
          mixBlendMode: isHovered ? 'difference' : 'normal',
          scale: isClicking ? 0.6 : isHovered ? 1.5 : 1,
          opacity: isVisible ? 1 : 0,
          zIndex: 999999,
        }}
      />

      {/* 2. Inertial Outer Floating Ring */}
      <div
        ref={outerRingRef}
        className="fixed top-0 left-0 w-11 h-11 rounded-full border pointer-events-none transition-[background-color,border-color,box-shadow,scale,opacity] duration-300"
        style={{
          transform: 'translate3d(0, 0, 0)',
          borderColor: isHovered ? 'rgba(255, 255, 255, 0.85)' : 'rgba(42, 59, 46, 0.28)',
          backgroundColor: isHovered ? 'rgba(42, 59, 46, 0.08)' : 'transparent',
          boxShadow: isHovered ? '0 0 16px rgba(139, 163, 144, 0.25)' : 'none',
          scale: isClicking ? 0.75 : isHovered ? 1.45 : 1,
          opacity: isVisible ? 1 : 0,
          zIndex: 999998,
          mixBlendMode: isHovered ? 'difference' : 'normal',
        }}
      />

      {/* 3. Ripple Click Wave Particles */}
      {ripples.map((ripple) => (
        <div
          key={ripple.id}
          className="fixed pointer-events-none rounded-full animate-ping border border-dashed"
          style={{
            left: ripple.x - 24,
            top: ripple.y - 24,
            width: '48px',
            height: '48px',
            borderColor: 'rgba(238, 228, 185, 0.85)',
            boxShadow: '0 0 12px rgba(238, 228, 185, 0.4)',
            zIndex: 999997,
            animationDuration: '0.8s',
          }}
        />
      ))}
    </>
  );
}
