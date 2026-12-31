export const locales = ['id', 'en'] as const
export type Locale = (typeof locales)[number]
export type Localized = Record<Locale, string>

export const siteName = 'Candra Febriyanto'

export interface Media {
  src: string
  width: number
  height: number
  alt?: Localized
}

export interface Profile {
  _id: string
  name: string
  role: Localized
  intro: Localized
  location?: string
  email?: string
  github?: string
  linkedin?: string
  behance?: string
  whatsapp?: string
  availability?: Localized
  photo?: Media
  cv?: Partial<Record<Locale, string | null>>
  showCover?: boolean
  coverTitle?: Localized
  coverSubtitle?: Localized
  seoTitle?: Localized
  seoDescription?: Localized
}

export interface Project {
  _id: string
  slug: string
  name: string
  role: Localized
  summary: Localized
  contribution: Localized
  caseStudy?: Localized
  challenge?: Localized
  outcome?: Localized
  award?: Localized
  awardYear?: number
  source?: string
  gallery?: Media[]
  stack?: string[]
  image?: Media
  link?: string
  linkLabel?: Localized
  order: number
}

export const experienceCategories = [
  { value: 'work', id: 'Kerja', en: 'Work' },
  { value: 'internship', id: 'Magang', en: 'Internship' },
  { value: 'bootcamp', id: 'Bootcamp', en: 'Bootcamp' },
  { value: 'organization', id: 'Organisasi', en: 'Organizations' },
  { value: 'volunteer', id: 'Relawan', en: 'Volunteering' },
] as const

export type ExperienceCategory = (typeof experienceCategories)[number]['value']

export interface Experience {
  _id: string
  organization: string
  role: Localized
  category?: ExperienceCategory | null
  start: string
  end?: string
  description: Localized
}

export interface SkillGroup {
  _id: string
  title: Localized
  skills: { _key: string; name: string; description: Localized }[]
  order: number
}

export interface Credential {
  _id: string
  title: Localized
  date: string
  image?: Media
  evidence?: string
}

export interface Testimonial {
  _id: string
  author: string
  role: Localized
  quote: Localized
  order: number
}

export interface Portfolio {
  profile: Profile | null
  siteCopy?: Partial<Record<keyof typeof messages.id, Localized>> | null
  projects: Project[]
  experiences: Experience[]
  skillGroups: SkillGroup[]
  credentials: Credential[]
  testimonials: Testimonial[]
}

export function isLocale(value: string): value is Locale {
  return value === 'id' || value === 'en'
}

export function local(value: Localized | undefined, locale: Locale) {
  return value?.[locale] || value?.id || value?.en || ''
}

export function monthLabel(value: string, locale: Locale) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return value
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en', {
    month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(`${value}-01T00:00:00Z`))
}

export const messages = {
  id: {
    top: 'Kembali ke atas', awards: 'Prestasi', awardsTitle: 'Prestasi & penghargaan', process: 'Proses', processTitle: 'Proses kerja',
    download: 'Unduh CV', copyEmail: 'Salin email', copied: 'Email disalin', source: 'Kode sumber',
    challenge: 'Tantangan', approach: 'Pendekatan', outcome: 'Hasil', gallery: 'Galeri proyek',
    nav: 'Navigasi portofolio', lang: 'Bahasa', projects: 'Proyek', viewWork: 'Lihat proyek',
    work: 'Proyek pilihan', pickProject: 'Pilih proyek', contribution: 'Lihat kontribusi',
    returnImage: 'Kembali ke cuplikan', myRole: 'Kontribusi saya', caseStudy: 'Baca studi kasus',
    offsite: 'Buka proyek', backToWork: 'Kembali ke proyek', tools: 'Keahlian & perangkat',
    skills: 'Keahlian', experience: 'Pengalaman', route: 'Jejak pengalaman',
    routeIntro: 'Perjalanan kerja, belajar, dan berkontribusi.', present: 'Sekarang',
    credentials: 'Sertifikasi', training: 'Sertifikasi & pelatihan', imagePending: 'Gambar menyusul',
    evidence: 'Lihat bukti', testimonials: 'Testimoni', prev: 'Sebelumnya', next: 'Berikutnya',
    contact: 'Kontak', collaborate: 'Bekerja sama', email: 'Email Candra',
    contactIntro: 'Untuk peluang frontend dan kolaborasi proyek.', skip: 'Lewati pembuka',
    repo: 'GitHub', stack: 'Teknologi', genericDescription: 'Portofolio frontend dan UI/UX Candra Febriyanto.',
  },
  en: {
    top: 'Back to top', awards: 'Awards', awardsTitle: 'Awards & recognition', process: 'Process', processTitle: 'How I work',
    download: 'Download CV', copyEmail: 'Copy email', copied: 'Email copied', source: 'Source code',
    challenge: 'Challenge', approach: 'Approach', outcome: 'Outcome', gallery: 'Project gallery',
    nav: 'Portfolio navigation', lang: 'Language', projects: 'Projects', viewWork: 'See my work',
    work: 'Selected work', pickProject: 'Choose a project', contribution: 'See my contribution',
    returnImage: 'Back to screenshot', myRole: 'My contribution', caseStudy: 'Read the case study',
    offsite: 'Open project', backToWork: 'Back to projects', tools: 'Skills & tools',
    skills: 'Skills', experience: 'Experience', route: 'Career route',
    routeIntro: 'My experience working, learning, and contributing.', present: 'Present',
    credentials: 'Training', training: 'Certifications & training', imagePending: 'Image to be added',
    evidence: 'View evidence', testimonials: 'Testimonials', prev: 'Previous', next: 'Next',
    contact: 'Contact', collaborate: 'Work with me', email: 'Email Candra',
    contactIntro: 'For frontend opportunities and project collaborations.', skip: 'Skip intro',
    repo: 'GitHub', stack: 'Technology', genericDescription: 'Candra Febriyanto’s frontend and UI/UX portfolio.',
  },
} satisfies Record<Locale, Record<string, string>>

export type SiteCopy = Record<keyof typeof messages.id, string>

export function siteCopy(portfolio: Portfolio, locale: Locale): SiteCopy {
  const copy = { ...messages[locale] }
  for (const key of Object.keys(copy) as (keyof SiteCopy)[]) {
    const edited = local(portfolio.siteCopy?.[key], locale)
    if (edited) copy[key] = edited
  }
  return copy
}
