"use client";

import steeringPng from '../../steering.png';

interface Props {
  className?: string;
}

/**
 * Renders the real steering wheel photograph.
 * The PNG has a transparent background so it composites cleanly over any
 * surface in both light and dark mode — no mix-blend or clip-path needed.
 *
 * GSAP in Hero and ScrollLockExperience targets the *wrapper* div, so all
 * rotation, scale and translate animations work exactly as before.
 */
export default function SteeringWheelAsset({ className = '' }: Props) {
  return (
    <img
      src={(steeringPng as any).src || (steeringPng as unknown as string)}
      alt="Steermaster Performance Steering Wheel"
      className={`object-contain select-none pointer-events-none ${className}`}
      draggable={false}
    />
  );
}
