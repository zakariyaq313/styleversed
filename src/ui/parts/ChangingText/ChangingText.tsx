import { useChanged } from '../../motion.ts';

/** Words that change in place: the new ones rise in. They don't move when they first appear. */
export function ChangingText({ text, className }: { text: string; className?: string }) {
  const changed = useChanged(text);
  return (
    <span key={text} className={className} data-enter={changed ? 'text' : undefined}>
      {text}
    </span>
  );
}
