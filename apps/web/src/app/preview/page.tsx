import Link from 'next/link';

export const metadata = { title: 'Design directions', robots: { index: false } };

const DIRECTIONS = [
  {
    href: '/preview/field',
    name: 'A. Field Journal',
    idea: 'Photo-led and documentary. The Barind itself opens the page; his work is told through field photographs and captions.',
  },
  {
    href: '/preview/monograph',
    name: 'B. Monograph',
    idea: 'White, calm and scholarly, like a well-set book. A table of contents stays on the left and publications come first.',
  },
  {
    href: '/preview/deep',
    name: 'C. Deep Water',
    idea: 'Dark and immersive. Rain falls on the canal and the water ripples under your cursor; the story is revealed as you scroll.',
  },
  {
    href: '/preview/log',
    name: 'D. Monograph with a water table',
    idea: 'B’s calm book layout, with one idea from the first version: the contents are drawn as a borehole log and a water-table marker sinks through it as you read.',
  },
  {
    href: '/preview/window',
    name: 'E. Picture window',
    idea: 'Half the screen is one large photograph that changes with what you are reading, filling from the bottom like a well. New photos, a new typeface, the whole site.',
  },
  {
    href: '/preview/clear',
    name: 'F. Clear profile',
    idea: 'A straightforward professional profile: top navigation, his photographs up front, key figures, a research stepper, a career timeline and a filterable photo gallery. Only the new photographs.',
  },
];

export default function PreviewIndex() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-20 font-sans sm:px-8">
      <h1 className="font-serif text-4xl">Design directions</h1>
      <p className="mt-4 text-text-soft">Same content and photographs, three different ways of presenting them.</p>
      <ul className="mt-10 divide-y divide-rule border-y border-rule">
        {DIRECTIONS.map((d) => (
          <li key={d.href}>
            <Link href={d.href} className="block py-6 hover:bg-surface-2">
              <span className="block font-serif text-2xl">{d.name}</span>
              <span className="mt-1 block text-text-soft">{d.idea}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
