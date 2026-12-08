import { Injectable, NotFoundException } from '@nestjs/common';
import type { Publication, PublicationKind, Topic } from '@iqh/content';
import { ContentStore } from './content.store.js';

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
  constructor(private readonly store: ContentStore) {}

  private get c() {
    return this.store.content;
  }

  getProfile() {
    const { profile, ledger, rechargeSteps, citationsByYear, portraits } = this.c;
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

    return this.c.publications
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
    const found = this.c.publications.find(
      (p) => p.id.toLowerCase() === id.toLowerCase(),
    );
    if (!found) throw new NotFoundException(`No publication with id "${id}".`);
    return found;
  }

  getPublicationStats() {
    const { publications, profile, citationsByYear } = this.c;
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
    return this.c.career;
  }

  getGallery() {
    return { stories: this.c.stories, pagePhotos: this.c.pagePhotos };
  }
}
