"use client";

import { useEffect, useRef } from 'react';

export default function SpeedParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = window.innerWidth;
    let height = window.innerHeight;

    let particles: Array<{ x: number; y: number; length: number; speed: number; color: string; opacity: number; thickness: number }> = [];

    const createParticle = (resetLeft = false) => {
      // Occasional red accents
      const isRed = Math.random() > 0.9;
      const isDark = document.documentElement.classList.contains('dark');
      return {
        x: resetLeft ? width + Math.random() * 200 : Math.random() * width,
        y: Math.random() * height,
        length: Math.random() * 200 + 50,
        speed: Math.random() * 25 + 10,
        color: isRed ? '#e30613' : (isDark ? '#ffffff' : '#000000'),
        opacity: isRed ? (Math.random() * 0.4 + 0.4) : (Math.random() * 0.15 + 0.05),
        thickness: Math.random() * 1.5 + 0.5,
      };
    };

    const initParticles = () => {
      particles = [];
      const numParticles = Math.floor(width / 15);
      for (let i = 0; i < numParticles; i++) {
        particles.push(createParticle(false));
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      initParticles();
    };

    // Re-initialize particles when theme changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
           initParticles();
        }
      });
    });
    observer.observe(document.documentElement, { attributes: true });

    window.addEventListener('resize', resize);
    resize(); // initial setup

    const draw = () => {
      // Clear with slight trailing effect (motion blur) by using globalAlpha with fillRect
      ctx.clearRect(0, 0, width, height);
      
      particles.forEach((p, i) => {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.length, p.y);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.lineWidth = p.thickness;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Move horizontally left
        p.x -= p.speed;

        // Reset if moved entirely off screen to the left
        if (p.x + p.length < 0) {
          particles[i] = createParticle(true);
        }
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      observer.disconnect();
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 z-0 pointer-events-none mix-blend-multiply opacity-30 dark:mix-blend-screen dark:opacity-60 transition-opacity duration-300"
    />
  );
}
