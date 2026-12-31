import career from '../../../../public/data/career.json';
import { filterCareer, normalizeText } from './filter-career';

describe('normalizeText', () => {
  it('ignores accents, uppercase letters and outer spaces', () => {
    expect(normalizeText('  Diseño ÁGIL ')).toBe('diseno agil');
  });
});

describe('filterCareer', () => {
  it('returns everything when the query is empty', () => {
    const result = filterCareer(career, '   ');
    expect(result.jobs).toHaveLength(career.jobs.length);
    expect(result.projects).toHaveLength(career.projects.length);
  });

  it('finds jobs and projects by technology and adds up the months', () => {
    const result = filterCareer(career, 'angular');
    expect(result.jobs.map(({ company }) => company)).toEqual([
      'Praxis',
      'Protiviti',
      'Ebiz Latin América',
    ]);
    expect(result.projects.map(({ name }) => name)).toEqual(['Vivero', 'Talentos Perú']);
    expect(result.totalMonths).toBe(12 + 4 + 25);
  });

  it('finds a project by name without its accent', () => {
    expect(filterCareer(career, 'talentos peru').projects).toHaveLength(1);
  });

  it('returns empty lists when nothing matches', () => {
    expect(filterCareer(career, 'cobol')).toEqual({
      query: 'cobol',
      jobs: [],
      projects: [],
      totalMonths: 0,
    });
  });

  it.each(career.featuredTechnologies)('has results for "%s"', (technology) => {
    const { jobs, projects } = filterCareer(career, technology);
    expect(jobs.length + projects.length).toBeGreaterThan(0);
  });
});
