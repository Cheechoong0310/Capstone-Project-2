interface DefinitionBlockProps {
  title?: string;
  children: React.ReactNode;
}

export default function DefinitionBlock({
  title = 'Direct answer',
  children,
}: DefinitionBlockProps) {
  return (
    <section className="mb-12 rounded-[2rem] border border-black/8 dark:border-white/8 bg-[#F7F7F7] dark:bg-[#0A0A0A] p-6 md:p-8">
      <div className="text-[10px] font-bold tracking-[0.3em] uppercase text-steer-red mb-4">
        {title}
      </div>
      <div className="text-base md:text-lg leading-8 text-black/75 dark:text-white/70">
        {children}
      </div>
    </section>
  );
}
