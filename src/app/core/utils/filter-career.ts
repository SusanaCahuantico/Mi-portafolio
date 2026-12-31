import { Career, CareerSearchResult } from '../models/career.model';
import { countMonths } from './dates';

/** Removes accents, uppercase letters and outer spaces so texts can be compared. */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function filterCareer(career: Career, query: string): CareerSearchResult {
  const normalizedQuery = normalizeText(query);
  const matches = (texts: string[]) =>
    texts.some((text) => normalizeText(text).includes(normalizedQuery));

  const jobs = career.jobs.filter((job) => matches([job.company, ...job.technologies]));
  const projects = career.projects.filter((project) =>
    matches([project.name, ...project.technologies]),
  );

  return {
    query: query.trim(),
    jobs,
    projects,
    totalMonths: jobs.reduce((total, job) => total + countMonths(job), 0),
  };
}
