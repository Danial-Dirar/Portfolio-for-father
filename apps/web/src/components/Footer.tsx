export function Footer({ name }: { name: string }) {
  return (
    <footer className="on-deep border-t border-white/10 bg-deep font-sans text-sm text-deep-soft">
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-8">
        <p>© {name}</p>
        <a href="#top" className="underline-offset-4 hover:text-deep-ink hover:underline">
          Back to the surface
        </a>
      </div>
    </footer>
  );
}
