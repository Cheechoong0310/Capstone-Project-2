import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface ContentPageHeroProps {
  eyebrow: string;
  title: string;
  intro: string;
  backHref: string;
  backLabel: string;
}

export default function ContentPageHero({
  eyebrow,
  title,
  intro,
  backHref,
  backLabel,
}: ContentPageHeroProps) {
  return (
    <header className="mb-12 md:mb-14">
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 text-black/50 dark:text-white/50 hover:text-steer-red transition-colors text-sm font-medium mb-8 md:mb-10"
      >
        <ArrowLeft size={16} />
        {backLabel}
      </Link>

      <div className="flex items-center gap-2 mb-4">
        <div className="w-5 h-px bg-steer-red" />
        <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-steer-red">
          {eyebrow}
        </span>
      </div>

      <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-black dark:text-white leading-tight mb-5">
        {title}
      </h1>

      <p className="text-lg md:text-xl leading-8 text-black/65 dark:text-white/60 max-w-3xl">
        {intro}
      </p>
    </header>
  );
}
