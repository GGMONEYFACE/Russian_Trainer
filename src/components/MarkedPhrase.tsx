import { splitPhrase } from "@/lib/russian";

export function MarkedPhrase({ phrase }: { phrase: string }) {
  const parts = splitPhrase(phrase);
  return (
    <span className="marked-phrase">
      {parts.map((part, index) => (
        <span key={`${part.stem}-${part.ending}-${index}`}>
          {index > 0 ? " " : null}
          <span className="morph-stem">{part.stem}</span>
          {part.ending ? <span className="morph-ending">{part.ending}</span> : null}
        </span>
      ))}
    </span>
  );
}
