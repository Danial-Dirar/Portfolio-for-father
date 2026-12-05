import type { Publication } from '@iqh/content';

const KIND_LABEL: Record<Publication['kind'], string> = {
  journal: 'Journal article',
  chapter: 'Book chapter',
  conference: 'Conference paper',
  report: 'Technical report',
  poster: 'Poster',
};

/** Bold his name in the author list so readers find his position quickly. */
function Authors({ authors }: { authors: string }) {
  const parts = authors.split(/(Hossain MI)/);
  return (
    <>
      {parts.map((part, i) =>
        part === 'Hossain MI' ? (
          <strong key={i} className="font-semibold text-text">
            {part}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function PublicationItem({ pub }: { pub: Publication }) {
  const titleClass = 'font-serif text-lg leading-snug [overflow-wrap:anywhere]';
  return (
    <article className="grid gap-1 py-5">
      <h4 className={titleClass}>
        {pub.doi ? (
          <a
            href={`https://doi.org/${pub.doi}`}
            target="_blank"
            rel="noreferrer"
            className="underline decoration-rule decoration-1 underline-offset-[5px] transition-colors hover:decoration-accent"
          >
            {pub.title}
            <span className="visually-hidden"> (opens the publisher page)</span>
          </a>
        ) : (
          pub.title
        )}
      </h4>
      <p className="font-sans text-sm leading-relaxed text-text-soft">
        <Authors authors={pub.authors} />
      </p>
      <p className="font-sans text-sm leading-relaxed text-text-soft">
        <em className="font-serif text-base not-italic text-text [font-style:italic]">{pub.venue}</em>
        {pub.details ? `, ${pub.details}` : ''}
      </p>
      <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-xs text-text-soft">
        <span>{KIND_LABEL[pub.kind]}</span>
        {pub.status && <span className="rounded-full bg-recharge-soft px-2 py-0.5 text-text">Accepted</span>}
        {typeof pub.citations === 'number' && pub.citations > 0 && <span className="figures">Cited by {pub.citations}</span>}
      </p>
    </article>
  );
}
