"use client";

import React, { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  phase: number;
  twinkleSpeed: number;
  vx: number;
  vy: number;
  drift: number;
  color: { r: number; g: number; b: number };
  baseOpacity: number;
}

export default function StarBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const starsRef = useRef<Star[]>([]);
  const imageRef = useRef<HTMLImageElement | null>(null);

  // Configurable settings
  const STAR_DENSITY = 0.0001; // Stars per pixel
  const PARALLAX_SPEED_FACTOR = 0.5;

  const OPACITY_SIZE_CORRELATION = 0.7;
  const OPACITY_RANDOMNESS = 0.3;
  const MIN_OPACITY = 0.15;
  const MAX_OPACITY = 0.9;

  const getRandomStarColor = () => {
    const r = 255;
    const g = 255;
    const b = 255;
    const tintFactor = Math.random() * 0.4 - 0.2;
    return {
      r: Math.min(255, Math.max(0, r + Math.floor(tintFactor * 50))),
      g: Math.min(255, Math.max(0, g + Math.floor(tintFactor * 20))),
      b: Math.min(255, Math.max(0, b + Math.floor(-tintFactor * 50))),
    };
  };

  const calculateOpacityFromSize = (radius: number, minRadius: number, maxRadius: number) => {
    const normalizedSize = (radius - minRadius) / (maxRadius - minRadius);
    const sizeBasedOpacity = normalizedSize * OPACITY_SIZE_CORRELATION;
    const randomComponent = (Math.random() - 0.5) * OPACITY_RANDOMNESS;
    const finalOpacity = sizeBasedOpacity + randomComponent + MIN_OPACITY;
    return Math.min(MAX_OPACITY, Math.max(MIN_OPACITY, finalOpacity));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let resizeTimeout: number | undefined;

    // Charger l'image PNG
    const img = new Image();
    img.src = "/image/LOGO-PYFAC-11-without-glow_2_.png.png"; // Mets ton image dans public/
    imageRef.current = img;

    function initCanvas() {
      const c = canvasRef.current;
      if (!c) return;
      c.width = window.innerWidth;
      c.height = window.innerHeight;
      generateStarsByDensity();
    }

    function generateStarsByDensity() {
      const c = canvasRef.current;
      if (!c) {
        starsRef.current = [];
        return;
      }

      const w = c.width;
      const h = c.height;
      const numStars = Math.floor(w * h * STAR_DENSITY);
      const minRadius = 0.5;
      const maxRadius = 2.0;

      const stars: Star[] = [];
      for (let i = 0; i < numStars; i++) {
        const radius = Math.random() * (maxRadius - minRadius) + minRadius;
        const baseOpacity = calculateOpacityFromSize(radius, minRadius, maxRadius);
        const parallaxSpeed = (radius / 3) * PARALLAX_SPEED_FACTOR;

        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          radius: radius,
          opacity: baseOpacity,
          baseOpacity: baseOpacity,
          phase: Math.random() * Math.PI * 10,
          twinkleSpeed: (Math.random() * 0.0002 + 0.02) * (baseOpacity + 0.5),

          vx: (Math.random() - 0.5) * 0.05 * parallaxSpeed,
          vy: (Math.random() - 0.5) * 0.05 * parallaxSpeed,
          drift: Math.random() * 0.01 + 0.005,
          color: getRandomStarColor(),
        });
      }

      starsRef.current = stars;
    }

    function animate() {
      const c = canvasRef.current;
      if (!c) return;

      const localCtx = c.getContext("2d");
      if (!localCtx) return;

      localCtx.clearRect(0, 0, c.width, c.height);

      // Dessiner les étoiles
      for (const star of starsRef.current) {
        star.x += star.vx + Math.sin(star.phase * 0.5) * star.drift;
        star.y += star.vy + Math.cos(star.phase * 0.3) * star.drift;

        if (star.x > c.width) star.x = 0;
        if (star.x < 0) star.x = c.width;
        if (star.y > c.height) star.y = 0;
        if (star.y < 0) star.y = c.height;

        star.opacity = star.baseOpacity * ((Math.sin(star.phase) + 1) / 2);
        star.phase += star.twinkleSpeed;

        const currentOpacity = star.opacity;
        const glowSize = star.radius * (2.5 + currentOpacity * 4);

        // Outer glow
        localCtx.beginPath();
        localCtx.arc(star.x, star.y, glowSize, 0, Math.PI * 2);
        const outerGradient = localCtx.createRadialGradient(star.x, star.y, 0, star.x, star.y, glowSize);
        outerGradient.addColorStop(0, `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, ${currentOpacity * 0.15})`);
        outerGradient.addColorStop(0.3, `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, ${currentOpacity * 0.08})`);
        outerGradient.addColorStop(1, `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, 0)`);
        localCtx.fillStyle = outerGradient;
        localCtx.fill();

        // Middle glow
        localCtx.beginPath();
        localCtx.arc(star.x, star.y, glowSize * 0.6, 0, Math.PI * 2);
        const middleGradient = localCtx.createRadialGradient(star.x, star.y, 0, star.x, star.y, glowSize * 0.6);
        middleGradient.addColorStop(0, `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, ${currentOpacity * 0.4})`);
        middleGradient.addColorStop(0.5, `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, ${currentOpacity * 0.15})`);
        middleGradient.addColorStop(1, `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, 0)`);
        localCtx.fillStyle = middleGradient;
        localCtx.fill();

        // Inner glow
        localCtx.beginPath();
        localCtx.arc(star.x, star.y, glowSize * 0.3, 0, Math.PI * 2);
        const innerGradient = localCtx.createRadialGradient(star.x, star.y, 0, star.x, star.y, glowSize * 0.3);
        innerGradient.addColorStop(0, `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, ${currentOpacity * 0.9})`);
        innerGradient.addColorStop(0.7, `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, ${currentOpacity * 0.4})`);
        innerGradient.addColorStop(1, `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, 0)`);
        localCtx.fillStyle = innerGradient;
        localCtx.fill();

        // Core star
        localCtx.beginPath();
        localCtx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        localCtx.fillStyle = `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, ${Math.min(1, currentOpacity * 1.2)})`;
        localCtx.fill();
      }

      // Dessiner le PNG centré avec taille fixe
      if (imageRef.current && imageRef.current.complete) {
        const img = imageRef.current;
        const size = 200; // largeur et hauteur fixe en pixels
        const x = c.width / 2 - size / 2;
        const y = c.height / 2 - size / 2;
        localCtx.drawImage(img, x, y, size, size);
      }

      animationIdRef.current = window.requestAnimationFrame(animate);
    }

    function handleResize() {
      if (resizeTimeout) clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(() => {
        if (animationIdRef.current) window.cancelAnimationFrame(animationIdRef.current);
        initCanvas();
        animate();
      }, 250);
    }

    initCanvas();
    animate();
    window.addEventListener("resize", handleResize);

    return () => {
      if (animationIdRef.current) window.cancelAnimationFrame(animationIdRef.current);
      window.removeEventListener("resize", handleResize);
      if (resizeTimeout) clearTimeout(resizeTimeout);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-10"
      style={{
        background: "linear-gradient(to bottom, #0a001a, #100020)",
        pointerEvents: "none",
        filter: "contrast(1.1) brightness(1.05)",
      }}
    />
  );
}
