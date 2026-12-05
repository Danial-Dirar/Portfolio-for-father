import type { Education, Organisation, Role } from '@iqh/content';

function RoleEntry({ role, sameAsOrg }: { role: Role; sameAsOrg: boolean }) {
  const range = sameAsOrg ? '' : role.start === role.end ? role.start : `${role.start} – ${role.end}`;
  return (
    <li className="relative grid gap-2 py-7 pl-8 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-8 md:pl-10">
      {/* Marker on the core */}
      <span aria-hidden="true" className="absolute left-0 top-9 h-px w-5 bg-text/60 md:w-6" />
      <p className="figures font-sans text-sm leading-snug text-text-soft">{range}</p>
      <div className="min-w-0">
        <h4 className="font-serif text-xl leading-snug">{role.title}</h4>
        {role.unit && <p className="mt-1 font-sans text-sm text-text-soft">{role.unit}</p>}
        {role.points.length > 0 && (
          <ul className="mt-3 max-w-[64ch] space-y-2 text-base leading-relaxed">
            {role.points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        )}
        {role.projects && role.projects.length > 0 && (
          <details className="group mt-4 max-w-[64ch] font-sans text-sm">
            <summary className="inline-flex cursor-pointer list-none items-center gap-2 text-accent-text underline-offset-4 hover:underline">
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" className="transition-transform group-open:rotate-90">
                <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              {role.projects.length} projects
            </summary>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed text-text-soft">
              {role.projects.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </li>
  );
}

function OrgBlock({ org, layer }: { org: Organisation; layer: string }) {
  return (
    <div className="relative">
      <div className="grid gap-1 pb-2 pt-10 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-8">
        <p className="figures font-sans text-sm text-text-soft">
          {org.start} – {org.end}
        </p>
        <h3 className="font-serif text-2xl leading-tight sm:text-3xl">
          {org.name}
          {org.place && <span className="text-text-soft">, {org.place}</span>}
        </h3>
      </div>
      <div className="relative">
        {/* The core sample: a coloured column for this employer */}
        <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-1.5 rounded-full" style={{ background: layer }} />
        <ol>
          {org.roles.map((r) => (
            <RoleEntry key={`${r.title}-${r.start}`} role={r} sameAsOrg={r.start === org.start && r.end === org.end} />
          ))}
        </ol>
      </div>
    </div>
  );
}

export function Career({
  academic,
  bmda,
  earlyCareer,
  education,
  modellingStudies,
}: {
  academic: Organisation[];
  bmda: Organisation;
  earlyCareer: Organisation;
  education: Education[];
  modellingStudies: { title: string; years: string }[];
}) {
  return (
    <section id="career" data-stratum="Clay" aria-labelledby="career-title" className="bg-surface-2 py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <h2 id="career-title" className="display text-[clamp(2.4rem,6vw,5.2rem)] lg:col-span-6">
            Career, drilled from the present down
          </h2>
          <p className="prose-measure text-lg leading-[1.7] text-text-soft lg:col-span-5 lg:col-start-8 lg:pt-4">
            Read it like a borehole log: the most recent work sits at the surface and each layer below is older. The long middle
            band is thirty-one years at the Barind Multipurpose Development Authority.
          </p>
        </div>

        <div className="mt-14 grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {academic.slice(0, 2).map((org) => (
              <OrgBlock key={org.name} org={org} layer="var(--paddy)" />
            ))}
            <OrgBlock org={bmda} layer="var(--ochre)" />
            <OrgBlock org={earlyCareer} layer="#7d5a3a" />
          </div>

          <aside className="space-y-14 lg:col-span-4" aria-label="Education and modelling studies">
            <div>
              <h3 className="font-serif text-2xl">Education</h3>
              <ol className="mt-4 divide-y divide-rule border-t border-rule">
                {education.map((e) => (
                  <li key={e.degree} className="py-5">
                    <p className="figures font-sans text-sm text-text-soft">
                      {e.year}
                      {e.grade ? `, ${e.grade}` : ''}
                    </p>
                    <p className="mt-1 font-serif text-lg leading-snug">{e.degree}</p>
                    <p className="font-sans text-sm text-text-soft">{e.institution}</p>
                    {e.thesis && (
                      <p className="mt-2 text-base italic leading-snug">
                        {e.thesis}
                        {e.supervisor && <span className="not-italic text-text-soft"> Supervised by {e.supervisor}.</span>}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="font-serif text-2xl">Research fellowships</h3>
              <ol className="mt-4 divide-y divide-rule border-t border-rule">
                {academic[2]?.roles.map((r) => (
                  <li key={r.title} className="py-5">
                    <p className="figures font-sans text-sm text-text-soft">
                      {r.start} – {r.end}
                    </p>
                    <p className="mt-1 font-serif text-lg leading-snug">{r.title}, RUET</p>
                    <p className="mt-1 text-base leading-snug text-text-soft">{r.points[0]}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="font-serif text-2xl">Groundwater modelling with IWM</h3>
              <p className="mt-2 text-base leading-snug text-text-soft">
                Seven mathematical-model studies of groundwater and surface water across northwest Bangladesh, run with the Institute of
                Water Modelling on behalf of BMDA.
              </p>
              <ol className="mt-4 divide-y divide-rule border-t border-rule">
                {modellingStudies.map((s) => (
                  <li key={s.title} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 py-3 text-sm leading-snug">
                    <span className="figures font-sans text-text-soft">{s.years}</span>
                    <span>{s.title}</span>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
