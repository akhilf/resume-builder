import mammoth from 'mammoth';
import { extractText, extractTextItems } from 'unpdf';

const SECTION_PATTERNS = [
  {
    key: 'summary',
    regex: /^(?:professional\s+summary|career\s+summary|executive\s+summary|summary|profile|about\s+me|about|objective|career\s+objective)\b[:\s-]*$/i,
  },
  {
    key: 'experience',
    regex: /^(?:work\s+experience|professional\s+experience|experience|employment\s+history|employment|career\s+history|work\s+history|relevant\s+experience)\b[:\s-]*$/i,
  },
  {
    key: 'projects',
    regex: /^(?:selected\s+projects|key\s+projects|personal\s+projects|projects|academic\s+projects)\b[:\s-]*$/i,
  },
  {
    key: 'education',
    regex: /^(?:education|academic\s+background|educational\s+qualifications|academics|qualifications)\b[:\s-]*$/i,
  },
  {
    key: 'skills',
    regex: /^(?:technical\s+skills|core\s+skills|key\s+skills|skills|competencies|core\s+competencies|technologies|tools\s*&\s*technologies|skills\s*&\s*tools)\b[:\s-]*$/i,
  },
  {
    key: 'certifications',
    regex: /^(?:certifications|certificates|licenses|credentials|awards|honors\s*&\s*awards|licenses\s*&\s*certifications)\b[:\s-]*$/i,
  },
];

const DATE_RANGE_REGEX =
  /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4})\s*(?:[-–—]+|to)\s*((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4}|Present|Current|Now)/i;

function makeId(prefix, idx) {
  return `${prefix}-${Date.now()}-${idx}`;
}

function cleanLine(line) {
  return String(line || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\t+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function normalizeTitleCase(str) {
  if (!str) return '';
  if (str === str.toUpperCase() && /[A-Z]/.test(str)) {
    return str
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return str;
}

function reconstructPdfLines(items) {
  if (!Array.isArray(items) || items.length === 0) return '';
  const pages = [];
  let currentPageItems = [];

  for (const item of items) {
    if (!item || typeof item.str !== 'string') continue;
    currentPageItems.push(item);
  }

  // Group items by approximate Y coordinate per page (fallback uses transform[5])
  const rows = new Map();
  for (const item of currentPageItems) {
    const text = item.str;
    if (!text.trim()) continue;
    const x = Array.isArray(item.transform) ? item.transform[4] : 0;
    const y = Array.isArray(item.transform) ? Math.round(item.transform[5] / 3) * 3 : 0;
    if (!rows.has(y)) rows.set(y, []);
    rows.get(y).push({ x, text });
  }

  const sortedY = [...rows.keys()].sort((a, b) => b - a);
  for (const y of sortedY) {
    const rowItems = rows.get(y).sort((a, b) => a.x - b.x);
    let line = '';
    let prevX = null;
    for (const part of rowItems) {
      if (prevX !== null && part.x - prevX > 12 && !line.endsWith(' ') && !part.text.startsWith(' ')) {
        line += ' ';
      }
      line += part.text;
      prevX = part.x + part.text.length * 4;
    }
    const cleaned = cleanLine(line);
    if (cleaned) pages.push(cleaned);
  }

  return pages.join('\n');
}

export async function extractRawTextFromFile({ fileName = '', mimeType = '', fileBase64 = '' }) {
  const lower = fileName.toLowerCase();
  const buffer = Buffer.from(fileBase64, 'base64');

  if (lower.endsWith('.json') || mimeType === 'application/json') {
    const text = buffer.toString('utf8');
    const parsed = JSON.parse(text);
    if (parsed?.data?.personal) {
      return { directResume: parsed, rawText: '' };
    }
    return { rawText: text };
  }

  if (lower.endsWith('.txt') || lower.endsWith('.md') || mimeType.startsWith('text/')) {
    return { rawText: buffer.toString('utf8') };
  }

  if (
    lower.endsWith('.docx') ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return { rawText: result.value || '' };
  }

  if (lower.endsWith('.pdf') || mimeType === 'application/pdf') {
    const uint8 = new Uint8Array(buffer);
    try {
      const { items } = await extractTextItems(uint8);
      const flatItems = Array.isArray(items?.[0]) ? items.flat() : items;
      const reconstructed = reconstructPdfLines(flatItems);
      if (reconstructed.trim().length >= 30) {
        return { rawText: reconstructed };
      }
    } catch {
      // Fallback to extractText below
    }
    const { text } = await extractText(uint8, { mergePages: true });
    return { rawText: text || '' };
  }

  throw new Error('Unsupported file format. Please upload a PDF, Word (.docx), TXT, or backup file.');
}

function detectSectionHeading(line) {
  const normalized = line
    .replace(/^[#*\-=_•\s]+/, '')
    .replace(/[:\-=_]+$/, '')
    .trim();
  if (!normalized || normalized.length > 42) return null;

  for (const { key, regex } of SECTION_PATTERNS) {
    if (regex.test(normalized)) return key;
  }
  return null;
}

function isBulletLine(line) {
  return /^(?:[-•*▪◦‣–]|\d+[.)])\s+/.test(line);
}

function stripBullet(line) {
  return line.replace(/^(?:[-•*▪◦‣–]|\d+[.)])\s+/, '').trim();
}

function extractContactAndHeader(headerLines) {
  const joined = headerLines.join('\n');

  const emailMatch = joined.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = joined.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}/);
  const linkedinMatch = joined.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[^\s|,;]+/i);
  const githubMatch = joined.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s|,;]+/i);

  let website = '';
  const withoutEmails = joined.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, ' ');
  const urlMatches = withoutEmails.match(/(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/[^\s|,;]*)?/gi) || [];
  for (const candidate of urlMatches) {
    const lower = candidate.toLowerCase();
    if (
      lower.includes('@') ||
      lower.includes('linkedin.com') ||
      lower.includes('github.com') ||
      lower.endsWith('.js') ||
      lower.endsWith('.css')
    ) {
      continue;
    }
    website = candidate.replace(/^https?:\/\//i, '');
    break;
  }

  const candidateTextLines = [];
  let location = '';

  for (const raw of headerLines) {
    const parts = raw.split(/[|•·]/).map((p) => p.trim()).filter(Boolean);
    for (const part of parts) {
      if (
        (emailMatch && part.includes(emailMatch[0])) ||
        (phoneMatch && part.includes(phoneMatch[0])) ||
        /linkedin\.com|github\.com|https?:\/\//i.test(part)
      ) {
        continue;
      }
      if (!location && /^[A-Za-z\s.'-]+,\s*[A-Za-z\s.'-]{2,20}$/.test(part) && part.length < 40) {
        location = part;
        continue;
      }
      candidateTextLines.push(part);
    }
  }

  const fullName = normalizeTitleCase(candidateTextLines[0] || '');
  const jobTitle =
    candidateTextLines[1] && candidateTextLines[1].length <= 80 ? candidateTextLines[1] : '';

  return {
    personal: {
      fullName,
      jobTitle,
      email: emailMatch?.[0] || '',
      phone: phoneMatch?.[0] || '',
      location,
      website,
      linkedin: linkedinMatch?.[0]?.replace(/^https?:\/\//i, '') || '',
      github: githubMatch?.[0]?.replace(/^https?:\/\//i, '') || '',
    },
    extraBioLines: candidateTextLines.slice(jobTitle ? 2 : 1),
  };
}

function parseExperience(lines) {
  if (!lines.length) return [];
  const entries = [];
  let current = null;

  const pushCurrent = () => {
    if (!current) return;
    current.highlights = current.bullets.join('\n');
    delete current.bullets;
    if (current.role || current.company || current.highlights) {
      entries.push(current);
    }
    current = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const dateMatch = line.match(DATE_RANGE_REGEX);
    const bullet = isBulletLine(line);

    if (!bullet && dateMatch) {
      pushCurrent();
      const withoutDate = line.replace(dateMatch[0], '').replace(/[|•·,–-]+$/g, '').trim();
      let role = withoutDate;
      let company = '';
      let location = '';

      if (/\s+(?:at|@)\s+/i.test(withoutDate)) {
        const parts = withoutDate.split(/\s+(?:at|@)\s+/i);
        role = parts[0].trim();
        company = parts.slice(1).join(' ').trim();
      } else if (/[|—–]/.test(withoutDate)) {
        const parts = withoutDate.split(/[|—–]/).map((s) => s.trim()).filter(Boolean);
        role = parts[0] || '';
        company = parts[1] || '';
        location = parts[2] || '';
      } else if (!withoutDate && i > 0 && !isBulletLine(lines[i - 1])) {
        role = lines[i - 1];
      }

      if (!company && i + 1 < lines.length && !isBulletLine(lines[i + 1]) && !DATE_RANGE_REGEX.test(lines[i + 1])) {
        const nextLine = lines[i + 1];
        if (nextLine.length < 70 && !/[.!?]$/.test(nextLine)) {
          const splitLoc = nextLine.split(/[|•·]/).map((s) => s.trim());
          company = splitLoc[0] || '';
          location = splitLoc[1] || location;
          i += 1;
        }
      }

      current = {
        id: makeId('exp', entries.length + 1),
        role: role || 'Role Title',
        company,
        location,
        startDate: dateMatch[1].trim(),
        endDate: dateMatch[2].trim(),
        bullets: [],
      };
      continue;
    }

    if (!current) {
      if (!bullet) {
        const parts = line.split(/[|—–@]/).map((s) => s.trim()).filter(Boolean);
        current = {
          id: makeId('exp', entries.length + 1),
          role: parts[0] || line,
          company: parts[1] || '',
          location: parts[2] || '',
          startDate: '',
          endDate: '',
          bullets: [],
        };
      }
      continue;
    }

    if (bullet) {
      const text = stripBullet(line);
      current.bullets.push(text ? text.charAt(0).toUpperCase() + text.slice(1) : '');
    } else if (current.bullets.length > 0 && !/^[A-Z][a-z]+:/.test(line)) {
      // Append wrapped line to previous bullet if it looks like continuation
      current.bullets[current.bullets.length - 1] += ` ${line}`;
    } else {
      current.bullets.push(line);
    }
  }

  pushCurrent();
  return entries;
}

function parseEducation(lines) {
  if (!lines.length) return [];
  const entries = [];
  let current = null;

  const pushCurrent = () => {
    if (current && (current.degree || current.school)) {
      entries.push(current);
    }
    current = null;
  };

  for (const line of lines) {
    const clean = stripBullet(line);
    const dateMatch = clean.match(DATE_RANGE_REGEX) || clean.match(/\b(19\d{2}|20\d{2})\b/);
    const gpaMatch = clean.match(/(?:GPA|CGPA)[:\s]*(\d\.\d{1,2}(?:\s*\/\s*\d(?:\.\d)?)?)/i);

    const looksLikeDegree = /\b(?:B\.?S\.?|B\.?A\.?|B\.?Tech|B\.?E\.?|M\.?S\.?|M\.?A\.?|M\.?Tech|MBA|Ph\.?D|Bachelor|Master|Associate|Diploma|Degree)\b/i.test(
      clean
    );

    if (looksLikeDegree || (!current && clean)) {
      if (current && (looksLikeDegree || dateMatch)) {
        pushCurrent();
      }
      if (!current) {
        let trimmed = clean;
        let startDate = '';
        let endDate = '';
        if (dateMatch && dateMatch[2]) {
          startDate = dateMatch[1];
          endDate = dateMatch[2];
          trimmed = trimmed.replace(dateMatch[0], '').trim();
        } else if (dateMatch && dateMatch[1]) {
          endDate = dateMatch[1];
          trimmed = trimmed.replace(dateMatch[0], '').trim();
        }
        if (gpaMatch) {
          trimmed = trimmed.replace(gpaMatch[0], '').trim();
        }
        const parts = trimmed.split(/[,|—–-]/).map((s) => s.trim()).filter(Boolean);
        current = {
          id: makeId('edu', entries.length + 1),
          degree: parts[0] || trimmed,
          school: parts[1] || '',
          location: '',
          startDate,
          endDate,
          gpa: gpaMatch?.[1] || '',
        };
        continue;
      }
    }

    if (current) {
      if (gpaMatch && !current.gpa) {
        current.gpa = gpaMatch[1];
      }
      if (dateMatch) {
        if (dateMatch[2]) {
          current.startDate = dateMatch[1];
          current.endDate = dateMatch[2];
        } else if (!current.endDate) {
          current.endDate = dateMatch[1];
        }
      }
      const leftover = clean
        .replace(DATE_RANGE_REGEX, '')
        .replace(/(?:GPA|CGPA)[:\s]*\d\.\d{1,2}(?:\s*\/\s*\d(?:\.\d)?)?/i, '')
        .replace(/^[,|—–\s-]+|[,|—–\s-]+$/g, '')
        .trim();
      if (leftover && !current.school) {
        current.school = leftover;
      }
    }
  }

  pushCurrent();
  return entries;
}

function parseProjects(lines) {
  if (!lines.length) return [];
  const entries = [];
  let current = null;

  const pushCurrent = () => {
    if (current && (current.name || current.description)) {
      current.description = current.description.trim();
      entries.push(current);
    }
    current = null;
  };

  for (const line of lines) {
    const bullet = isBulletLine(line);
    const clean = stripBullet(line);
    const linkMatch = clean.match(/(?:https?:\/\/)?(?:www\.)?(?:github\.com|gitlab\.com|[a-z0-9-]+\.[a-z]{2,})\/[^\s]+/i);

    if (!bullet && (!current || /[|—–]/.test(clean) || clean.length < 70)) {
      if (current && current.description) {
        pushCurrent();
      }
      if (!current) {
        const cleanedNoLink = linkMatch ? clean.replace(linkMatch[0], '').trim() : clean;
        const parts = cleanedNoLink.split(/[|—–]/).map((s) => s.trim()).filter(Boolean);
        current = {
          id: makeId('proj', entries.length + 1),
          name: parts[0] || cleanedNoLink,
          tech: parts[1] || '',
          link: linkMatch?.[0]?.replace(/^https?:\/\//i, '') || '',
          description: '',
        };
        continue;
      }
    }

    if (current) {
      current.description += (current.description ? ' ' : '') + clean;
    }
  }

  pushCurrent();
  return entries;
}

function parseSkills(lines) {
  const seen = new Set();
  const skills = [];

  for (const line of lines) {
    const withoutCategory = line.replace(/^[A-Za-z\s&/]+:\s*/, '');
    const tokens = withoutCategory
      .split(/[,|•·/;\n]+/)
      .map((s) => stripBullet(s).trim())
      .filter((s) => s.length >= 1 && s.length <= 40);

    for (const token of tokens) {
      const key = token.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        skills.push(token);
      }
    }
  }

  return skills.slice(0, 35);
}

function parseCertifications(lines) {
  return lines
    .map((line, idx) => {
      const clean = stripBullet(line);
      const yearMatch = clean.match(/\b(19\d{2}|20\d{2})\b/);
      const withoutYear = yearMatch ? clean.replace(yearMatch[0], '').trim() : clean;
      const parts = withoutYear.split(/[|—–-]/).map((s) => s.trim()).filter(Boolean);
      return {
        id: makeId('cert', idx + 1),
        name: parts[0] || withoutYear,
        issuer: parts[1] || '',
        year: yearMatch?.[1] || '',
      };
    })
    .filter((c) => c.name);
}

export function parseResumeText(rawText) {
  const rawLines = String(rawText || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map(cleanLine)
    .filter(Boolean);

  const headerLines = [];
  const buckets = {
    summary: [],
    experience: [],
    projects: [],
    education: [],
    skills: [],
    certifications: [],
  };

  let activeSection = null;
  for (const line of rawLines) {
    const detected = detectSectionHeading(line);
    if (detected) {
      activeSection = detected;
      continue;
    }
    if (!activeSection) {
      headerLines.push(line);
    } else {
      buckets[activeSection].push(line);
    }
  }

  const { personal, extraBioLines } = extractContactAndHeader(headerLines);

  const summaryText = (buckets.summary.length > 0 ? buckets.summary : extraBioLines)
    .map(stripBullet)
    .join(' ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return {
    title: personal.jobTitle || personal.fullName || 'Imported Resume',
    data: {
      personal,
      summary: summaryText,
      experience: parseExperience(buckets.experience),
      projects: parseProjects(buckets.projects),
      education: parseEducation(buckets.education),
      skills: parseSkills(buckets.skills),
      certifications: parseCertifications(buckets.certifications),
    },
  };
}
