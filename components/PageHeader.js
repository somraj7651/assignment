export default function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-8">
      <div>
        {eyebrow && (
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brass mb-1.5">{eyebrow}</p>
        )}
        <h1 className="font-display text-2xl text-ink">{title}</h1>
        {description && <p className="text-slate text-sm mt-1.5 max-w-xl">{description}</p>}
      </div>
      {action}
    </div>
  );
}
