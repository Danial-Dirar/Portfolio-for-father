import { landscapes } from '@iqh/content';
import { getCareer, getGallery, getProfile, getPublications } from '@/lib/data';
import { Header } from '@/components/Header';
import { DepthGauge } from '@/components/DepthGauge';
import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
import { Strata } from '@/components/Strata';
import { Research } from '@/components/Research';
import { Publications } from '@/components/Publications';
import { Career } from '@/components/Career';
import { FieldArchive } from '@/components/FieldArchive';
import { Teaching } from '@/components/Teaching';
import { Contact } from '@/components/Contact';
import { Footer } from '@/components/Footer';

export default async function Home() {
  const [{ profile, ledger, rechargeSteps, citationsByYear, portraits }, pubs, career, gallery] = await Promise.all([
    getProfile(),
    getPublications(),
    getCareer(),
    getGallery(),
  ]);

  const refs = Object.fromEntries(
    pubs.items.map((p) => [p.id, { title: p.title, doi: p.doi, year: p.year, venue: p.venue }]),
  );

  return (
    <>
      <Header />
      <DepthGauge />
      <main id="main">
        <Hero profile={profile} portrait={portraits.formal} />
        <About profile={profile} ledger={ledger} landscape={landscapes.canal} portrait={portraits.field} />
        <Strata direction="down" />
        <Research steps={rechargeSteps} refs={refs} />
        <Strata direction="up" />
        <Publications items={pubs.items} metrics={profile.metrics} citationsByYear={citationsByYear} />
        <Career
          academic={career.academic}
          bmda={career.bmda}
          earlyCareer={career.earlyCareer}
          education={career.education}
          modellingStudies={career.modellingStudies}
        />
        <FieldArchive stories={gallery.stories} />
        <Teaching
          courses={career.courses}
          supervision={career.supervision}
          service={career.service}
          memberships={career.memberships}
          training={career.training}
        />
        <Strata direction="down" />
        <Contact profile={profile} />
      </main>
      <Footer name={profile.name} />
    </>
  );
}
