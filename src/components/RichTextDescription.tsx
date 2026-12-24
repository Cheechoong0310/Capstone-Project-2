function renderInlineFormatting(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);

  return parts.map((part, index) => {
    const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
    if (!boldMatch) return part;

    return (
      <strong key={`${boldMatch[1]}-${index}`} className="font-semibold text-black dark:text-white">
        {boldMatch[1]}
      </strong>
    );
  });
}

export default function RichTextDescription({ value }: { value: string }) {
  const paragraphs = value
    .split(/\n\s*\n/g)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) return null;

  return (
    <div className="space-y-4 text-base leading-relaxed text-black/65 dark:text-white/60">
      {paragraphs.map((paragraph, paragraphIndex) => {
        const lines = paragraph.split('\n');

        return (
          <p key={`${paragraph.slice(0, 24)}-${paragraphIndex}`}>
            {lines.map((line, lineIndex) => (
              <span key={`${line}-${lineIndex}`}>
                {lineIndex > 0 && <br />}
                {renderInlineFormatting(line)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
