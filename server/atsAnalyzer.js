const ACTION_VERBS = new Set([
  'accelerated', 'achieved', 'architected', 'automated', 'built', 'championed',
  'collaborated', 'consolidated', 'created', 'decreased', 'delivered', 'designed',
  'developed', 'directed', 'engineered', 'enhanced', 'established', 'executed',
  'expanded', 'facilitated', 'formulated', 'generated', 'grew', 'guided',
  'implemented', 'improved', 'increased', 'initiated', 'innovated', 'integrated',
  'launched', 'led', 'managed', 'mentored', 'migrated', 'modernized', 'optimized',
  'orchestrated', 'owned', 'pioneered', 'planned', 'produced', 'reduced',
  'refactored', 'redesigned', 'resolved', 'revamped', 'scaled', 'shipped',
  'simplified', 'spearheaded', 'standardized', 'streamlined', 'strengthened',
  'supervised', 'transformed', 'upgraded',
]);

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'will', 'have',
  'are', 'you', 'our', 'about', 'work', 'role', 'team', 'years', 'experience',
  'using', 'such', 'into', 'more', 'than', 'also', 'other', 'must', 'able',
  'should', 'well', 'including', 'across', 'within', 'their', 'they', 'what',
  'when', 'where', 'which', 'while', 'strong', 'skills', 'required', 'preferred',
]);

function extractKeywords(text) {
  const tokens = (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  const counts = new Map();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([word]) => word);
}

export function analyzeResume(data = {}, jobDescription = '') {
  const checks = [];
  let score = 0;

  const personal = data.personal || {};
  const hasName = Boolean(personal.fullName?.trim());
  const hasContact = Boolean(personal.email?.trim() && personal.phone?.trim());
  const hasLinks = Boolean(personal.linkedin?.trim() || personal.website?.trim() || personal.github?.trim());

  if (hasName && hasContact) {
    score += 15;
    checks.push({ id: 'contact', label: 'Complete contact details', status: 'pass', detail: 'Name, email, and phone are present.' });
  } else {
    checks.push({ id: 'contact', label: 'Complete contact details', status: 'warn', detail: 'Add your full name, email, and phone number.' });
  }

  if (hasLinks) {
    score += 5;
    checks.push({ id: 'links', label: 'Professional profile links', status: 'pass', detail: 'LinkedIn, GitHub, or portfolio link included.' });
  } else {
    checks.push({ id: 'links', label: 'Professional profile links', status: 'warn', detail: 'Add a LinkedIn, GitHub, or portfolio URL.' });
  }

  const summaryWords = (data.summary || '').trim().split(/\s+/).filter(Boolean).length;
  if (summaryWords >= 20 && summaryWords <= 85) {
    score += 15;
    checks.push({ id: 'summary', label: 'Concise professional summary', status: 'pass', detail: `${summaryWords} words — concise and scannable.` });
  } else if (summaryWords > 0) {
    score += 8;
    checks.push({ id: 'summary', label: 'Professional summary length', status: 'warn', detail: `${summaryWords} words. Aim for 20–85 words.` });
  } else {
    checks.push({ id: 'summary', label: 'Professional summary missing', status: 'fail', detail: 'Add a 2–4 sentence professional summary.' });
  }

  const experience = Array.isArray(data.experience) ? data.experience : [];
  const allBullets = experience.flatMap((exp) =>
    (exp.highlights || '').split('\n').map((line) => line.replace(/^[-•*]\s*/, '').trim()).filter(Boolean)
  );

  if (experience.length > 0 && allBullets.length >= 3) {
    score += 20;
    checks.push({ id: 'experience', label: 'Work experience coverage', status: 'pass', detail: `${experience.length} role(s) with ${allBullets.length} bullet points.` });
  } else if (experience.length > 0) {
    score += 10;
    checks.push({ id: 'experience', label: 'Work experience depth', status: 'warn', detail: 'Add at least 3–5 impact bullets across your roles.' });
  } else {
    checks.push({ id: 'experience', label: 'Work experience missing', status: 'fail', detail: 'Add relevant work or internship experience.' });
  }

  const metricRegex = /\d+%|\$\d+|\d+\+|\d+x|\b\d{2,}\b/i;
  const quantifiedBullets = allBullets.filter((b) => metricRegex.test(b));
  if (quantifiedBullets.length >= 2) {
    score += 15;
    checks.push({ id: 'metrics', label: 'Quantified impact metrics', status: 'pass', detail: `${quantifiedBullets.length} bullet(s) include measurable numbers or percentages.` });
  } else {
    score += quantifiedBullets.length * 5;
    checks.push({ id: 'metrics', label: 'Quantified impact metrics', status: 'warn', detail: 'Include numbers, percentages, or scale (e.g., "reduced latency by 35%").' });
  }

  const strongVerbBullets = allBullets.filter((b) => {
    const firstWord = b.toLowerCase().split(/\s+/)[0]?.replace(/[^a-z]/g, '');
    return ACTION_VERBS.has(firstWord);
  });
  if (allBullets.length > 0 && strongVerbBullets.length / allBullets.length >= 0.5) {
    score += 15;
    checks.push({ id: 'verbs', label: 'Strong action verbs', status: 'pass', detail: `${strongVerbBullets.length}/${allBullets.length} bullets start with strong action verbs.` });
  } else {
    score += 6;
    checks.push({ id: 'verbs', label: 'Strong action verbs', status: 'warn', detail: 'Start bullets with action verbs like Built, Architected, Led, Optimized.' });
  }

  const skills = Array.isArray(data.skills) ? data.skills.filter((s) => s?.trim()) : [];
  const education = Array.isArray(data.education) ? data.education : [];
  if (skills.length >= 6 && education.length >= 1) {
    score += 15;
    checks.push({ id: 'skills_edu', label: 'Skills & Education completeness', status: 'pass', detail: `${skills.length} skills and ${education.length} education entry(ies).` });
  } else {
    score += 7;
    checks.push({ id: 'skills_edu', label: 'Skills & Education completeness', status: 'warn', detail: 'Include at least 6 relevant skills and your education.' });
  }

  let jobMatch = null;
  if (jobDescription.trim()) {
    const resumeCorpus = JSON.stringify(data).toLowerCase();
    const jdKeywords = extractKeywords(jobDescription);
    const matched = jdKeywords.filter((kw) => resumeCorpus.includes(kw));
    const missing = jdKeywords.filter((kw) => !resumeCorpus.includes(kw));
    const matchPercent = jdKeywords.length ? Math.round((matched.length / jdKeywords.length) * 100) : 0;
    jobMatch = {
      matchPercent,
      totalKeywords: jdKeywords.length,
      matchedKeywords: matched,
      missingKeywords: missing.slice(0, 15),
    };
  }

  return {
    score: Math.min(100, score),
    checks,
    jobMatch,
    stats: {
      bulletCount: allBullets.length,
      quantifiedCount: quantifiedBullets.length,
      skillCount: skills.length,
      summaryWords,
    },
  };
}
