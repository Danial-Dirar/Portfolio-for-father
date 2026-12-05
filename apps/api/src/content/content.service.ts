import { Injectable, NotFoundException } from '@nestjs/common';
import {
  academic,
  bmda,
  citationsByYear,
  courses,
  earlyCareer,
  education,
  ledger,
  memberships,
  modellingStudies,
  portraits,
  profile,
  publications,
  rechargeSteps,
  service,
  stories,
  supervision,
  training,
  type Publication,
  type PublicationKind,
  type Topic,
} from '@iqh/content';

export interface PublicationQuery {
  q?: string;
  kind?: PublicationKind;
  topic?: Topic;
  featured?: boolean;
}

const normalise = (value: string) =>
  value.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

@Injectable()
export class ContentService {
  getProfile() {
    return { profile, ledger, rechargeSteps, citationsByYear, portraits };
  }

  /** Newest first; within a year, journals before chapters before conference papers. */
  findPublications(query: PublicationQuery = {}): Publication[] {
    const order: Record<PublicationKind, number> = {
      journal: 0,
      chapter: 1,
      conference: 2,
      report: 3,
      poster: 4,
    };
    const terms = query.q
      ? normalise(query.q).split(/\s+/).filter(Boolean)
      : [];

    return publications
      .filter((p) => (query.kind ? p.kind === query.kind : true))
      .filter((p) => (query.topic ? p.topics.includes(query.topic) : true))
      .filter((p) => (query.featured ? p.featured === true : true))
      .filter((p) => {
        if (terms.length === 0) return true;
        const haystack = normalise(
          [
            p.title,
            p.authors,
            p.venue,
            p.details ?? '',
            String(p.year),
            ...p.topics,
          ].join(' '),
        );
        return terms.every((t) => haystack.includes(t));
      })
      .sort(
        (a, b) =>
          b.year - a.year ||
          order[a.kind] - order[b.kind] ||
          a.id.localeCompare(b.id, 'en', { numeric: true }),
      );
  }

  findPublication(id: string): Publication {
    const found = publications.find(
      (p) => p.id.toLowerCase() === id.toLowerCase(),
    );
    if (!found) throw new NotFoundException(`No publication with id "${id}".`);
    return found;
  }

  getPublicationStats() {
    const byKind = publications.reduce<Record<string, number>>((acc, p) => {
      acc[p.kind] = (acc[p.kind] ?? 0) + 1;
      return acc;
    }, {});
    return {
      total: publications.length,
      byKind,
      metrics: profile.metrics,
      citationsByYear,
    };
  }

  getCareer() {
    return {
      education,
      academic,
      bmda,
      earlyCareer,
      modellingStudies,
      courses,
      supervision,
      training,
      service,
      memberships,
    };
  }

  getGallery() {
    return { stories };
  }
}
