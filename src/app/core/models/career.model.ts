export interface Job {
  company: string;
  role: string;
  /** Month in YYYY-MM format. */
  startMonth: string;
  /** Month in YYYY-MM format. The whole month counts. */
  endMonth: string;
  summary: string;
  technologies: string[];
}

export interface Project {
  name: string;
  summary: string;
  technologies: string[];
  /** Paths inside the public folder. The first one is the main image. */
  images: string[];
  /** true for real screenshots, false for illustrations. */
  isScreenshot: boolean;
  /** Color of the glow behind the screens. */
  accentColor: string;
  codeUrl: string | null;
}

export interface Career {
  featuredTechnologies: string[];
  jobs: Job[];
  projects: Project[];
}

export interface CareerSearchResult {
  query: string;
  jobs: Job[];
  projects: Project[];
  totalMonths: number;
}
