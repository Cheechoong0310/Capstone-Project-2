"use client";

import { motion } from 'motion/react';
import Link from 'next/link';
import type { CategoryCard } from '../types';
import ProductImage from './ProductImage';

// Crawlable anchor variant of motion.div so Googlebot can follow category links.
const MotionLink = motion.create(Link);

// Keep rows balanced as the admin adds categories: 2 across for a pair, 3 for
// anything larger, with a 4th column once there are enough cards to fill it.
function gridColumns(count: number) {
  if (count <= 1) return 'grid-cols-1';
  if (count === 2) return 'grid-cols-1 sm:grid-cols-2';
  if (count % 4 === 0) return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
  return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
}

export default function FitmentShowcase({ categories }: { categories: CategoryCard[] }) {
  if (categories.length === 0) return null;

  return (
    <section
      id="collection"
      className="py-24 md:py-32 bg-white dark:bg-[#000000] transition-colors duration-500"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col items-center mb-12 gap-4 text-center">
          <h3 className="text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight font-sans text-black dark:text-white">
            Shop by Category
          </h3>
          <p className="text-black/55 dark:text-white/55 max-w-xl">
            Browse our BMW upgrades by category and find the perfect fit for your build.
          </p>
        </div>

        <div className={`grid gap-6 ${gridColumns(categories.length)}`}>
          {categories.map((card, idx) => (
            <MotionLink
              key={card.name}
              href={card.href}
              onClick={() => window.dispatchEvent(new CustomEvent('steermaster-show-loader'))}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -4 }}
              className="group relative block overflow-hidden rounded-3xl bg-[#FAFAFA] dark:bg-[#080808] border border-black/5 dark:border-white/5 hover:border-steer-red/30 hover:shadow-xl hover:shadow-steer-red/5 transition-colors duration-300"
            >
              <ProductImage
                src={card.image}
                alt={`${card.name} — Steermaster BMW upgrades`}
                className="aspect-square w-full"
                imgClassName="group-hover:scale-105 transition-transform duration-500 ease-out"
              />
              <div className="absolute inset-x-0 bottom-0 rounded-b-3xl bg-black/85 group-hover:bg-steer-red py-4 px-5 text-center backdrop-blur-sm transition-colors duration-300">
                <span className="text-base md:text-lg font-semibold tracking-tight text-white">
                  {card.name}
                </span>
              </div>
            </MotionLink>
          ))}
        </div>
      </div>
    </section>
  );
}
