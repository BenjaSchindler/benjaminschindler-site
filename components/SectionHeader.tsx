export function SectionHeader({ title }: { title: string }) {
  return (
    <header className="section-heading">
      <h2 className="font-serif text-[clamp(1.72rem,3vw,2.3rem)] leading-[1.08] tracking-tight text-balance">
        {title}
      </h2>
      <span className="section-engraving" aria-hidden />
    </header>
  );
}
