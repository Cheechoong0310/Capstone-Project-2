import type { FAQItem } from '../../content/geo';

export default function FAQList({ items }: { items: FAQItem[] }) {
  return (
    <section className="mb-12">
      <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-white mb-6">
        Frequently asked questions
      </h2>
      <div className="space-y-6">
        {items.map((item) => (
          <div key={item.question}>
            <h3 className="text-xl font-semibold text-black dark:text-white mb-2">
              {item.question}
            </h3>
            <p className="text-base leading-8 text-black/65 dark:text-white/60">
              {item.answer}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
