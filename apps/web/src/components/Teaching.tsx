import type { Service, Training } from '@iqh/content';

export function Teaching({
  courses,
  supervision,
  service,
  memberships,
  training,
}: {
  courses: string[];
  supervision: { title: string; body: string; date?: string }[];
  service: Service[];
  memberships: { title: string; body: string; id: string }[];
  training: Training[];
}) {
  return (
    <section id="teaching" data-stratum="Gravel" aria-labelledby="teaching-title" className="border-t border-rule py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <h2 id="teaching-title" className="display max-w-[14ch] text-[clamp(2.4rem,6vw,5.2rem)]">
          Teaching, mentoring and service
        </h2>

        <div className="mt-16 grid gap-16 lg:grid-cols-2 lg:gap-20">
          <div>
            <h3 className="font-serif text-2xl">Courses taught</h3>
            <ul className="mt-4 divide-y divide-rule border-t border-rule">
              {courses.map((c) => (
                <li key={c} className="py-3 text-base">
                  {c}
                </li>
              ))}
            </ul>

            <h3 className="mt-14 font-serif text-2xl">Supervision</h3>
            <ul className="mt-4 divide-y divide-rule border-t border-rule">
              {supervision.map((s) => (
                <li key={s.title} className="py-5">
                  <p className="font-sans text-sm text-text-soft">
                    {s.title}
                    {s.date ? `, ${s.date}` : ''}
                  </p>
                  <p className="mt-2 max-w-[62ch] text-base leading-relaxed">{s.body}</p>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-2xl">Committees and panels</h3>
            <ul className="mt-4 divide-y divide-rule border-t border-rule">
              {service.map((s) => (
                <li key={s.role + s.body} className="py-5">
                  <p className="font-sans text-sm text-text-soft">
                    {s.role}, <span className="figures">{s.date}</span>
                  </p>
                  <p className="mt-2 max-w-[62ch] text-base leading-relaxed">{s.body}</p>
                </li>
              ))}
            </ul>

            <h3 className="mt-14 font-serif text-2xl">Memberships</h3>
            <ul className="mt-4 divide-y divide-rule border-t border-rule">
              {memberships.map((m) => (
                <li key={m.body} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                  <span className="text-base">
                    {m.title}, {m.body}
                  </span>
                  <span className="figures font-sans text-sm text-text-soft">{m.id}</span>
                </li>
              ))}
            </ul>

            <details className="group mt-14">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 border-y border-rule py-4">
                <span className="font-serif text-2xl">Professional training</span>
                <span className="flex items-center gap-2 font-sans text-sm text-text-soft">
                  {training.length} courses, 1996–2025
                  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" className="transition-transform group-open:rotate-90">
                    <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </span>
              </summary>
              <ul className="divide-y divide-rule">
                {training.map((t) => (
                  <li key={t.title + t.date} className="grid gap-1 py-4 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-4">
                    <span className="figures font-sans text-sm text-text-soft">{t.date}</span>
                    <span>
                      <span className="block text-base leading-snug">{t.title}</span>
                      <span className="block font-sans text-sm text-text-soft">
                        {t.provider}
                        {t.note ? `. ${t.note}` : ''}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}
