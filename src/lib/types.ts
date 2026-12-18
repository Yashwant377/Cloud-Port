export type ID = string;

export interface Skill {
  id: ID;
  name: string;
  /** Brand logo key/slug (e.g. aws, docker, kubernetes, python) */
  slug?: string;
  /** Brand hex color accent */
  color?: string;
  /** Optional custom uploaded icon (`media:<id>` or URL) */
  iconSrc?: string;
  note?: string;
}

export interface SkillCategory {
  id: ID;
  name: string;
  icon: string;
  blurb?: string;
  skills: Skill[];
}

export type CertStatus = "completed" | "in-progress";

export interface Certification {
  id: ID;
  name: string;
  issuer: string;
  date?: string;
  credentialId?: string;
  link?: string;
  tech: string[];
  status: CertStatus;
  /** tailwind-free hex accent for the badge mark */
  accent: string;
  note?: string;
}

export type ProjectStatus = "concept" | "in-progress" | "completed";

export interface Project {
  id: ID;
  title: string;
  category: string;
  status: ProjectStatus;
  description: string;
  stack: string[];
  github?: string;
  demo?: string;
  features: string[];
  architecture: string;
  learnings: string;
  featured: boolean;
  visible: boolean;
  icon: string;
  hue: number;
}

export type ExperienceType =
  | "education"
  | "internship"
  | "training"
  | "certification"
  | "milestone";

export interface ExperienceItem {
  id: ID;
  type: ExperienceType;
  title: string;
  org: string;
  start?: string;
  end?: string;
  description: string;
  tags: string[];
}

export interface EventPhoto {
  id: ID;
  /** `media:<assetId>` reference or a direct URL */
  src: string;
  caption?: string;
  alt?: string;
}

export type PublishStatus = "draft" | "published" | "archived";

export interface EventItem {
  id: ID;
  title: string;
  date?: string;
  location?: string;
  category: string;
  description: string;
  cover?: string;
  photos: EventPhoto[];
  status: PublishStatus;
  featured: boolean;
  createdAt: string;
}

export interface ContactMessage {
  id: ID;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
  read: boolean;
  archived: boolean;
}

export interface MediaAsset {
  id: ID;
  name: string;
  type: string;
  size: number;
  width?: number;
  height?: number;
  src: string;
  createdAt: string;
}

export interface ServiceItem {
  id: ID;
  title: string;
  description: string;
  icon: string;
}

export interface SocialLinks {
  github: string;
  linkedin: string;
  email: string;
  credly: string;
  medium: string;
  quora: string;
  reddit: string;
  twitter: string;
  instagram: string;
  youtube: string;
  telegram: string;
}

export interface Profile {
  name: string;
  headline: string;
  summary: string;
  location: string;
  email: string;
  /** `asset:avatar`, `media:<id>` or URL — Hero intro avatar (top-left badge) */
  photo: string;
  /** independent photo inside the `$ whoami` terminal card in the Hero */
  whoamiPhoto: string;
  /** independent photo for the About "Who I Am" card */
  aboutPhoto: string;
  socials: SocialLinks;
  resumeUpdated: string;
  resumeVisible: boolean;
  /** Blur public resume previews so content is only readable after download */
  blurResumePreview: boolean;
}

export type ResumeRole = "cloud" | "devops" | "networking";

/** One targeted resume (Cloud / DevOps / Networking) uploaded from the Admin dashboard. */
export interface RoleResume {
  id: ID;
  role: ResumeRole;
  label: string;
  tagline: string;
  accent: string;
  file: ResumeFile;
}

export interface HeroContent {
  badge: string;
  heading: string;
  headingAccent: string;
  roles: string[];
  description: string;
  showTerminal: boolean;
}

export interface JourneyStep {
  id: ID;
  year: string;
  title: string;
  detail: string;
}

export interface AboutContent {
  paragraphs: string[];
  philosophy: string;
  goals: string[];
  journey: JourneyStep[];
}

export interface SectionMeta {
  title: string;
  subtitle?: string;
  enabled: boolean;
}

export type SectionKey =
  | "about"
  | "skills"
  | "certifications"
  | "projects"
  | "experience"
  | "events"
  | "github"
  | "services"
  | "resume"
  | "contact";

export interface Settings {
  defaultTheme: "dark" | "light";
  accent: string;
  accent2: string;
  animations: boolean;
  sectionOrder: SectionKey[];
  sections: Record<SectionKey, SectionMeta>;
  footerText: string;
}

export interface SeoConfig {
  title: string;
  description: string;
  keywords: string;
}

export interface DbConfig {
  endpoint: string;
  apiKey: string;
  connectionString: string;
  web3formsKey: string;
  lastSync?: string;
  lastPull?: string;
}

export interface ResumeFile {
  b64: string;
  name: string;
  size?: number;
  uploadedAt: string;
}

export interface Content {
  version: number;
  updatedAt: string;
  /** Legacy single resume (kept only for migrating previously stored content) */
  resumeFile?: ResumeFile;
  /** Targeted resumes per role — Cloud / DevOps / Networking */
  resumes: RoleResume[];
  profile: Profile;
  hero: HeroContent;
  about: AboutContent;
  skillCategories: SkillCategory[];
  certifications: Certification[];
  projects: Project[];
  experiences: ExperienceItem[];
  events: EventItem[];
  services: ServiceItem[];
  messages: ContactMessage[];
  media: MediaAsset[];
  settings: Settings;
  seo: SeoConfig;
  db: DbConfig;
}
