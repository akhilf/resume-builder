export const DEFAULT_SECTION_ORDER = [
  'summary',
  'experience',
  'projects',
  'education',
  'skills',
  'certifications',
];

export const SECTION_LABELS = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  projects: 'Projects',
  education: 'Education',
  skills: 'Skills',
  certifications: 'Certifications',
};

export const TEMPLATES = [
  { id: 'modern', name: 'Modern Split', description: 'Two-column studio layout with sidebar' },
  { id: 'classic', name: 'Classic Executive', description: 'Single-column ATS-friendly layout' },
  { id: 'minimal', name: 'Swiss Minimal', description: 'Clean editorial grid layout' },
];

export const ACCENT_COLORS = [
  { name: 'Cobalt', value: '#2563eb' },
  { name: 'Emerald', value: '#059669' },
  { name: 'Slate', value: '#1e293b' },
  { name: 'Indigo', value: '#4f46e5' },
  { name: 'Burgundy', value: '#9f1239' },
  { name: 'Teal', value: '#0f766e' },
];

export const FONT_OPTIONS = [
  { id: 'inter', name: 'Inter (Clean Sans)', css: "'Inter', system-ui, sans-serif" },
  { id: 'jakarta', name: 'Plus Jakarta Sans', css: "'Plus Jakarta Sans', system-ui, sans-serif" },
  { id: 'merriweather', name: 'Merriweather (Serif)', css: "'Merriweather', Georgia, serif" },
];

export const SAMPLE_RESUMES = {
  swe: {
    title: 'Senior Full-Stack Engineer',
    template: 'modern',
    accentColor: '#2563eb',
    fontFamily: 'inter',
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    data: {
      personal: {
        fullName: 'Aarav Mehta',
        jobTitle: 'Senior Full-Stack Software Engineer',
        email: 'aarav.mehta@example.com',
        phone: '+1 (415) 890-3412',
        location: 'San Francisco, CA',
        website: 'aaravmehta.dev',
        linkedin: 'linkedin.com/in/aaravmehta',
        github: 'github.com/aaravmehta',
      },
      summary:
        'Full-Stack Software Engineer with 6+ years of experience architecting low-latency React web applications and scalable Node.js microservices. Proven track record reducing API latency by 42%, mentoring cross-functional squads, and shipping accessible products serving 2M+ monthly active users.',
      experience: [
        {
          id: 'exp-1',
          role: 'Senior Software Engineer',
          company: 'CloudPulse Technologies',
          location: 'San Francisco, CA',
          startDate: 'Mar 2023',
          endDate: 'Present',
          highlights:
            'Architected a real-time analytics dashboard in React 18 and TypeScript used by 18,000+ enterprise teams.\nEngineered Node.js and Redis caching pipelines that cut p95 API response time from 480ms to 190ms (60% faster).\nMentored 5 engineers through bi-weekly design reviews, raising unit & integration test coverage from 54% to 88%.',
        },
        {
          id: 'exp-2',
          role: 'Full-Stack Engineer',
          company: 'Veloce Commerce',
          location: 'Seattle, WA',
          startDate: 'Jul 2020',
          endDate: 'Feb 2023',
          highlights:
            'Built a modular checkout workflow using React, Express, and Stripe webhooks, increasing mobile conversion by 14%.\nAutomated CI/CD preview deployments with GitHub Actions and Docker, cutting release cycles from 3 days to 2 hours.\nCollaborated with product designers to launch a WCAG AA component library adopted across 4 internal apps.',
        },
      ],
      projects: [
        {
          id: 'proj-1',
          name: 'FlowQueue — Distributed Job Scheduler',
          tech: 'Node.js, PostgreSQL, React, WebSockets',
          link: 'github.com/aaravmehta/flowqueue',
          description:
            'Open-source job queue dashboard supporting cron triggers, exponential backoff retries, and live worker telemetry for 10,000+ jobs/min.',
        },
      ],
      education: [
        {
          id: 'edu-1',
          degree: 'B.S. in Computer Science',
          school: 'University of Washington',
          location: 'Seattle, WA',
          startDate: '2016',
          endDate: '2020',
          gpa: '3.85 / 4.0',
        },
      ],
      skills: [
        'React',
        'TypeScript',
        'Node.js',
        'Express',
        'PostgreSQL',
        'Redis',
        'GraphQL',
        'Docker',
        'AWS',
        'CI/CD',
        'Tailwind CSS',
        'Playwright',
      ],
      certifications: [
        {
          id: 'cert-1',
          name: 'AWS Certified Solutions Architect – Associate',
          issuer: 'Amazon Web Services',
          year: '2024',
        },
      ],
    },
  },
  designer: {
    title: 'Lead Product Designer',
    template: 'minimal',
    accentColor: '#0f766e',
    fontFamily: 'jakarta',
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    data: {
      personal: {
        fullName: 'Maya Lin',
        jobTitle: 'Lead Product Designer',
        email: 'maya.lin@example.com',
        phone: '+1 (212) 555-0194',
        location: 'New York, NY',
        website: 'mayalin.design',
        linkedin: 'linkedin.com/in/mayalindesign',
        github: '',
      },
      summary:
        'Product Designer with 7 years of experience shaping B2B SaaS workflows, multi-platform design systems, and zero-to-one consumer experiences. Combines qualitative user research with interactive prototyping to turn complex workflows into intuitive interfaces.',
      experience: [
        {
          id: 'exp-d1',
          role: 'Lead Product Designer',
          company: 'Ledgerly FinTech',
          location: 'New York, NY',
          startDate: 'Jan 2022',
          endDate: 'Present',
          highlights:
            'Redesigned the automated invoicing experience, reducing customer onboarding time by 38% across 12,000 SMBs.\nEstablished a multi-brand Figma token system synced with React components, cutting UI QA handoff bugs by 52%.\nConducted 60+ usability interviews and synthesized insights into quarterly product roadmaps.',
        },
      ],
      projects: [
        {
          id: 'proj-d1',
          name: 'Prism UI Token Kit',
          tech: 'Figma, Design Tokens, CSS Variables',
          link: 'mayalin.design/prism',
          description:
            'Accessible color-contrast and spacing system downloaded by 4,500+ designers.',
        },
      ],
      education: [
        {
          id: 'edu-d1',
          degree: 'B.F.A. in Communication Design',
          school: 'Parsons School of Design',
          location: 'New York, NY',
          startDate: '2015',
          endDate: '2019',
          gpa: '',
        },
      ],
      skills: [
        'Product Strategy',
        'Figma',
        'Design Systems',
        'User Research',
        'Prototyping',
        'WCAG Accessibility',
        'HTML/CSS',
        'Information Architecture',
      ],
      certifications: [],
    },
  },
  blank: {
    title: 'My Resume',
    template: 'classic',
    accentColor: '#1e293b',
    fontFamily: 'inter',
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    data: {
      personal: {
        fullName: '',
        jobTitle: '',
        email: '',
        phone: '',
        location: '',
        website: '',
        linkedin: '',
        github: '',
      },
      summary: '',
      experience: [],
      projects: [],
      education: [],
      skills: [],
      certifications: [],
    },
  },
};
