import { DEFAULT_SECTION_ORDER } from '../data/templates';

export const SPACING_OPTIONS = [
  {
    id: 'compact',
    name: 'Compact',
    vars: {
      '--tpl-pad-y': '16px',
      '--tpl-pad-x': '22px',
      '--tpl-section-gap': '9px',
      '--tpl-entry-gap': '7px',
      '--tpl-body-size': '8.9pt',
      '--tpl-line-height': '1.38',
    },
  },
  {
    id: 'balanced',
    name: 'Balanced',
    vars: {
      '--tpl-pad-y': '22px',
      '--tpl-pad-x': '26px',
      '--tpl-section-gap': '14px',
      '--tpl-entry-gap': '10px',
      '--tpl-body-size': '9.5pt',
      '--tpl-line-height': '1.46',
    },
  },
  {
    id: 'spacious',
    name: 'Spacious',
    vars: {
      '--tpl-pad-y': '28px',
      '--tpl-pad-x': '30px',
      '--tpl-section-gap': '18px',
      '--tpl-entry-gap': '13px',
      '--tpl-body-size': '10pt',
      '--tpl-line-height': '1.54',
    },
  },
];

function cleanSpaces(text) {
  return String(text || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\t+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function normalizeUrl(url) {
  return cleanSpaces(url).replace(/^https?:\/\/(?:www\.)?/i, '').replace(/\/+$/, '');
}

function normalizeName(name) {
  const cleaned = cleanSpaces(name);
  if (cleaned && cleaned === cleaned.toUpperCase() && /[A-Z]/.test(cleaned)) {
    return cleaned.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return cleaned;
}

function cleanBullets(text) {
  const rawLines = String(text || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const merged = [];
  for (const line of rawLines) {
    const hasExplicitBullet = /^(?:[-•*▪◦‣–]|\d+[.)])\s*/.test(line);
    const cleaned = cleanSpaces(line.replace(/^(?:[-•*▪◦‣–]|\d+[.)])\s*/, ''));
    if (!cleaned) continue;

    if (!hasExplicitBullet && merged.length > 0 && /^[a-z]/.test(cleaned)) {
      merged[merged.length - 1] += ` ${cleaned}`;
    } else {
      const capitalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
      merged.push(capitalized);
    }
  }

  return merged.join('\n');
}

export function autoFixResume(resume, currentPaperHeightPx = 0) {
  const fixes = [];
  const data = resume.data || {};
  const personal = data.personal || {};

  const nextPersonal = {
    fullName: normalizeName(personal.fullName),
    jobTitle: cleanSpaces(personal.jobTitle),
    email: cleanSpaces(personal.email).toLowerCase(),
    phone: cleanSpaces(personal.phone),
    location: cleanSpaces(personal.location),
    website: normalizeUrl(personal.website),
    linkedin: normalizeUrl(personal.linkedin),
    github: normalizeUrl(personal.github),
  };

  if (JSON.stringify(nextPersonal) !== JSON.stringify(personal)) {
    fixes.push('Aligned and normalized contact details');
  }

  const rawSummary = data.summary || '';
  const nextSummary = cleanSpaces(rawSummary.replace(/\r?\n+/g, ' '));
  if (nextSummary !== rawSummary) {
    fixes.push('Fixed summary line breaks and spacing');
  }

  const rawExp = Array.isArray(data.experience) ? data.experience : [];
  let cleanedBulletCount = 0;
  const nextExp = rawExp
    .map((exp) => {
      const nextHighlights = cleanBullets(exp.highlights);
      if (nextHighlights !== (exp.highlights || '')) {
        cleanedBulletCount += 1;
      }
      return {
        ...exp,
        role: cleanSpaces(exp.role),
        company: cleanSpaces(exp.company),
        location: cleanSpaces(exp.location),
        startDate: cleanSpaces(exp.startDate),
        endDate: cleanSpaces(exp.endDate),
        highlights: nextHighlights,
      };
    })
    .filter((exp) => exp.role || exp.company || exp.highlights);

  if (cleanedBulletCount > 0 || nextExp.length !== rawExp.length) {
    fixes.push('Standardized work experience bullets and removed empty entries');
  }

  const rawProjects = Array.isArray(data.projects) ? data.projects : [];
  const nextProjects = rawProjects
    .map((proj) => ({
      ...proj,
      name: cleanSpaces(proj.name),
      tech: cleanSpaces(proj.tech),
      link: normalizeUrl(proj.link),
      description: cleanSpaces(String(proj.description || '').replace(/\r?\n+/g, ' ')),
    }))
    .filter((proj) => proj.name || proj.description);

  if (JSON.stringify(nextProjects) !== JSON.stringify(rawProjects)) {
    fixes.push('Cleaned project formatting and links');
  }

  const rawEdu = Array.isArray(data.education) ? data.education : [];
  const nextEdu = rawEdu
    .map((edu) => ({
      ...edu,
      degree: cleanSpaces(edu.degree),
      school: cleanSpaces(edu.school),
      location: cleanSpaces(edu.location),
      startDate: cleanSpaces(edu.startDate),
      endDate: cleanSpaces(edu.endDate),
      gpa: cleanSpaces(edu.gpa),
    }))
    .filter((edu) => edu.degree || edu.school);

  const rawSkills = Array.isArray(data.skills) ? data.skills : [];
  const seenSkills = new Set();
  const nextSkills = [];
  for (const s of rawSkills) {
    const cleaned = cleanSpaces(s);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seenSkills.has(key)) {
      seenSkills.add(key);
      nextSkills.push(cleaned);
    }
  }
  if (nextSkills.length !== rawSkills.length) {
    fixes.push(`Removed ${rawSkills.length - nextSkills.length} duplicate or blank skill(s)`);
  }

  const rawCerts = Array.isArray(data.certifications) ? data.certifications : [];
  const nextCerts = rawCerts
    .map((cert) => ({
      ...cert,
      name: cleanSpaces(cert.name),
      issuer: cleanSpaces(cert.issuer),
      year: cleanSpaces(cert.year),
    }))
    .filter((cert) => cert.name);

  let nextSpacing = resume.spacing || 'balanced';
  if (currentPaperHeightPx > 1135 && nextSpacing !== 'compact') {
    nextSpacing = 'compact';
    fixes.push('Switched spacing to Compact to prevent page overflow');
  } else if (currentPaperHeightPx > 0 && currentPaperHeightPx < 820 && nextSpacing !== 'spacious') {
    nextSpacing = 'spacious';
    fixes.push('Switched spacing to Spacious for balanced page fill');
  } else if (!resume.spacing) {
    nextSpacing = 'balanced';
  }

  const validOrder = (resume.sectionOrder || []).filter((k) => DEFAULT_SECTION_ORDER.includes(k));
  const missingOrder = DEFAULT_SECTION_ORDER.filter((k) => !validOrder.includes(k));
  const nextOrder = [...validOrder, ...missingOrder];

  if (fixes.length === 0) {
    fixes.push('Layout, spacing, and alignment already look clean!');
  }

  return {
    fixes,
    fixedResume: {
      ...resume,
      spacing: nextSpacing,
      sectionOrder: nextOrder,
      data: {
        personal: nextPersonal,
        summary: nextSummary,
        experience: nextExp,
        projects: nextProjects,
        education: nextEdu,
        skills: nextSkills,
        certifications: nextCerts,
      },
    },
  };
}
