import { Document, Font, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { authorParts, citation, OWN_NAME, type Cv, type CvEntry } from '@/lib/cv';

/*
  The CV as an A4 PDF, drawn in the browser when the visitor downloads it
  (DownloadCvButton), so it works on a static host too. It uses the PDF standard fonts (Helvetica and Times),
  so nothing has to be downloaded or embedded; those fonts only cover the
  Windows-1252 characters, so text passes through `pdfText` first.
*/

// Words are never broken with a hyphen.
Font.registerHyphenationCallback((word) => [word]);

const ACCENT = '#0a6b4c';
const INK = '#13243a';
const SOFT = '#556270';
const BODY = '#3c4a59';

const s = StyleSheet.create({
  page: { paddingTop: 44, paddingBottom: 52, paddingHorizontal: 46, fontFamily: 'Helvetica', fontSize: 9.5, color: INK },
  // The line height (9.5pt type × 1.4) sits on the content, in points: set on the page it
  // stops the page numbers from drawing, and as a multiplier on a View it is inherited wrongly.
  body: { lineHeight: '13.3pt' },
  kicker: { fontSize: 8.5, color: ACCENT, letterSpacing: 0.8, textTransform: 'uppercase' },
  name: { fontFamily: 'Times-Bold', fontSize: 24, marginTop: 4, lineHeight: 1.15 },
  title: { fontFamily: 'Helvetica-Bold', fontSize: 11, marginTop: 4 },
  post: { color: BODY, marginTop: 1 },
  contact: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  contactItem: { width: '50%', flexDirection: 'row', paddingRight: 10, marginTop: 2 },
  contactLabel: { color: SOFT, width: 42 },
  contactWide: { width: '100%' },
  contactWideLabel: { width: 128 },
  link: { color: ACCENT, textDecoration: 'none' },
  section: { marginTop: 16 },
  h2: { fontFamily: 'Times-Bold', fontSize: 13.5, paddingBottom: 2, borderBottomWidth: 0.75, borderBottomColor: INK, marginBottom: 6 },
  lead: { color: SOFT, marginBottom: 5 },
  para: { color: BODY, marginBottom: 4 },
  entry: { flexDirection: 'row', paddingVertical: 3 },
  when: { width: 92, paddingRight: 8, color: SOFT },
  entryBody: { flex: 1 },
  heading: { fontFamily: 'Helvetica-Bold' },
  sub: { color: BODY },
  note: { flexDirection: 'row', color: BODY, marginTop: 1 },
  bullet: { width: 9, color: '#9fb0a9' },
  h3: { fontFamily: 'Helvetica-Bold', marginTop: 6, marginBottom: 3 },
  pub: { flexDirection: 'row', color: BODY, marginBottom: 3 },
  pubNo: { width: 20, color: SOFT },
  own: { fontFamily: 'Helvetica-Bold', color: INK },
  footLeft: { position: 'absolute', bottom: 24, left: 46, fontSize: 8, color: SOFT },
  footRight: { position: 'absolute', bottom: 24, right: 46, fontSize: 8, color: SOFT },
});

const CP1252_EXTRA = new Set('€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ');
/** Keeps what the standard fonts can draw: Latin-1, the Windows-1252 extras, and accents folded away otherwise. */
export function pdfText(value: string): string {
  let out = '';
  for (const ch of value.normalize('NFC')) {
    const code = ch.codePointAt(0)!;
    if (code < 0x100 || CP1252_EXTRA.has(ch)) out += ch;
    else if (ch === '−' || ch === '‐' || ch === '‑') out += '-';
    else if (ch === ' ' || ch === ' ' || ch === ' ') out += ' ';
    else out += ch.normalize('NFKD').replace(/[^\u0000-ÿ]/g, '');
  }
  return out;
}
const t = pdfText;

function Section({ title, lead, children }: { title: string; lead?: string; children: React.ReactNode }) {
  return (
    <View style={s.section}>
      {/* Keeps the heading with the first lines under it. */}
      <View wrap={false} minPresenceAhead={40}>
        <Text style={s.h2}>{t(title)}</Text>
        {lead && <Text style={s.lead}>{t(lead)}</Text>}
      </View>
      {children}
    </View>
  );
}

function Entry({ e }: { e: CvEntry }) {
  return (
    <View style={s.entry} wrap={false}>
      <Text style={s.when}>{t(e.when ?? '')}</Text>
      <View style={s.entryBody}>
        <Text style={s.heading}>{t(e.heading)}</Text>
        {e.sub && <Text style={s.sub}>{t(e.sub)}</Text>}
        {e.notes?.map((n) => (
          <View key={n} style={s.note}>
            <Text style={s.bullet}>•</Text>
            <Text style={{ flex: 1 }}>{t(n)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function CvDocument({ cv }: { cv: Cv }) {
  const fullName = cv.honorific ? `${cv.name}, ${cv.honorific}` : cv.name;
  return (
    <Document title={t(`${cv.name}: curriculum vitae`)} author={t(cv.name)} subject="Curriculum vitae" language="en">
      <Page size="A4" style={s.page}>
        <Text style={s.footLeft} fixed>
          {t(`${cv.name}, curriculum vitae`)}
        </Text>
        <Text style={s.footRight} fixed render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        <View style={s.body}>
        <View>
          <Text style={s.kicker}>Curriculum vitae</Text>
          <Text style={s.name}>{t(fullName)}</Text>
          <Text style={s.title}>{t(cv.title)}</Text>
          <Text style={s.post}>{t(cv.post)}</Text>
          <View style={s.contact}>
            {cv.contact.map((c) => (
              // Web addresses are long, so each gets a whole line.
              <View key={c.label + c.value} style={c.href?.startsWith('http') ? [s.contactItem, s.contactWide] : s.contactItem}>
                <Text style={c.href?.startsWith('http') ? [s.contactLabel, s.contactWideLabel] : s.contactLabel}>{t(c.label)}</Text>
                {c.href ? (
                  <Link src={c.href} style={[s.link, { flex: 1 }]}>
                    {t(c.value)}
                  </Link>
                ) : (
                  <Text style={{ flex: 1 }}>{t(c.value)}</Text>
                )}
              </View>
            ))}
          </View>
        </View>

        <Section title="Profile">
          {cv.summary.map((p) => (
            <Text key={p.slice(0, 40)} style={s.para}>
              {t(p)}
            </Text>
          ))}
        </Section>

        {cv.sections.map((sec) => (
          <Section key={sec.id} title={sec.title} lead={sec.lead}>
            {sec.list && <Text style={[s.para, sec.entries ? { marginBottom: 6 } : {}]}>{t(`${sec.list.join('; ')}.`)}</Text>}
            {sec.entries?.map((e, i) => <Entry key={i} e={e} />)}
            {sec.publications?.map((g) => (
              <View key={g.title}>
                <Text style={s.h3} minPresenceAhead={30}>
                  {t(`${g.title} (${g.items.length})`)}
                </Text>
                {g.items.map((p, i) => {
                  const c = citation(p);
                  return (
                    <View key={p.id} style={s.pub} wrap={false}>
                      <Text style={s.pubNo}>{i + 1}.</Text>
                      <Text style={{ flex: 1 }}>
                        {authorParts(p.authors).map((part, j) =>
                          part === OWN_NAME ? (
                            <Text key={j} style={s.own}>
                              {part}
                            </Text>
                          ) : (
                            t(part)
                          ),
                        )}{' '}
                        {t(`${c.year} ${c.title} `)}
                        <Text style={{ fontFamily: 'Helvetica-Oblique' }}>{t(c.venue)}</Text>
                        {t(c.rest)}
                        {c.doi && (
                          <>
                            {' '}
                            <Link src={`https://doi.org/${c.doi}`} style={s.link}>
                              {t(`doi:${c.doi}`)}
                            </Link>
                          </>
                        )}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ))}
          </Section>
        ))}
        </View>
      </Page>
    </Document>
  );
}

