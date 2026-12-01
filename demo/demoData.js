// Sample dataset for `npm run demo` and the README screenshots (`npm run media`).
//
// Everything is fictional: the persona, the companies (none of them is a real
// employer), and every URL points at example.com. Dates are computed relative to
// `now` so the demo always looks current (fresh postings, upcoming interviews, a
// funnel spread over the last few weeks) no matter when it's launched.
//
// Pure: no I/O. scripts/demo.js writes the result to disk via server/seed.js.

import { readFileSync } from 'fs';
import { sha256Json } from '../server/hash.js';

const cvData = JSON.parse(readFileSync(new URL('./cv.json', import.meta.url), 'utf8'));

// lib/isJobStale flags any score whose promptVersion isn't the current one, so the
// demo must use the live value. Read from the TS source (this file is plain Node, no
// TS loader) rather than hardcoded, so bumping the prompt version can't silently turn
// every demo score "stale" — __tests__/demo/demoData.test.ts guards this too.
const ATS_PROMPT_VERSION = readFileSync(new URL('../lib/atsConstants.ts', import.meta.url), 'utf8')
  .match(/ATS_PROMPT_VERSION\s*=\s*'([^']+)'/)?.[1];
if (!ATS_PROMPT_VERSION) throw new Error('demo/demoData.js: could not read ATS_PROMPT_VERSION from lib/atsConstants.ts');

// Deterministic UUIDs (the routes validate ids as UUIDs), so re-seeding produces the
// same ids and links between records (job → CV, candidate → job) stay stable.
const uuid = (prefix, n) => `${prefix}-0000-4000-8000-${String(n).padStart(12, '0')}`;
const CV_ID = uuid('00000000', 1);
const CV_TAILORED_ID = uuid('00000000', 2);

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

const kw = (keyword, status, importance, frequency, analysis) => ({ keyword, status, importance, frequency, analysis });

/** An ATS analysis in the exact shape services/aiService.ts produces. */
const ats = ({ score, estimated, critical, important, recommendations, summary }) => ({
  analysis: {
    overallScore: score,
    estimatedNewScore: estimated,
    criticalKeywords: critical,
    importantKeywords: important,
    formattingChecks: [
      { label: 'Contact information', status: 'pass', detail: 'Email, phone and location are present.' },
      { label: 'Consistent date format', status: 'pass' },
      { label: 'Action verbs', status: 'pass', detail: 'Bullets open with strong verbs (Rebuilt, Introduced, Built).' },
      { label: 'Measurable achievements', status: score >= 80 ? 'pass' : 'warning', detail: score >= 80 ? undefined : 'Only half of the bullets carry a number.' },
      { label: 'Keyword stuffing', status: 'pass' },
      { label: 'Bullet usage', status: 'pass' },
    ],
    recommendations,
    summary,
  },
  provider: 'fake',
  model: 'demo',
  promptVersion: ATS_PROMPT_VERSION,
  jobDescriptionHash: 'demo',
});

const JOBS = [
  {
    n: 1, company: 'Northwind Analytics', title: 'Senior Full-Stack Engineer (TypeScript)', status: 'interview', priority: 1,
    location: 'Lyon, France', workMode: 'hybrid', contractType: 'CDI', salaryRange: '60–70k €', source: 'france_travail',
    path: ['lead', 'to_apply', 'applied', 'screening', 'interview'], startedDaysAgo: 26,
    description: 'Northwind Analytics builds a self-serve BI platform for mid-market retailers. You will own features end to end across our React front end and Node.js/PostgreSQL services, contribute to our design system, and help raise the bar on testing (Playwright, Vitest). 5+ years of TypeScript experience required; experience with data-heavy dashboards is a plus.',
    keywords: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Playwright', 'Design system'],
    appointment: { inDays: 2, type: 'interview', label: 'Technical interview with the CTO', contact: 'Claire (CTO)' },
    ats: ats({
      score: 86, estimated: 93,
      critical: [
        kw('TypeScript', 'present', 'critical', 4, 'Clearly established across skills and two roles.'),
        kw('React', 'present', 'critical', 3, 'Current and previous role.'),
        kw('Node.js', 'present', 'critical', 3, 'Back-end of the invoicing rebuild.'),
        kw('PostgreSQL', 'present', 'critical', 2, 'Listed in skills and tech stack.'),
      ],
      important: [
        kw('Playwright', 'present', 'important', 2, 'Strong match: you introduced the e2e strategy.'),
        kw('Design system', 'missing', 'important', 0, 'Not mentioned anywhere in the CV.'),
        kw('Dashboards', 'partial', 'important', 1, 'Implied by the invoicing module, never stated.'),
      ],
      recommendations: [
        { section: 'Experience — Ledgerly', issue: 'The posting stresses a design system; you likely contributed to one but never say so.', before: 'Rebuilt the invoicing module (React + Node.js) used by 3,000 companies, cutting related support tickets by 40%', after: 'Rebuilt the invoicing module (React + Node.js) on top of our shared component library, used by 3,000 companies — cutting related support tickets by 40%' },
        { section: 'Summary', issue: 'Mention data-heavy UIs to match the BI context.', before: 'TypeScript and React on the front end', after: 'TypeScript and React on the front end, including data-heavy dashboards' },
      ],
      summary: 'Strong technical fit: every critical keyword is present. Adding the design-system and dashboard angles would close the remaining gap.',
    }),
  },
  {
    n: 2, company: 'Helio Energy', title: 'Lead Front-End Engineer', status: 'screening', priority: 1,
    location: 'Remote (France)', workMode: 'remote', contractType: 'CDI', salaryRange: '65–75k €', source: 'claude_cli',
    path: ['lead', 'to_apply', 'applied', 'screening'], startedDaysAgo: 18,
    description: 'Helio Energy helps households monitor and optimise their solar installations. We are looking for a Lead Front-End Engineer to drive our React/Next.js web app, mentor two developers, and own front-end performance and accessibility.',
    keywords: ['React', 'Next.js', 'Accessibility', 'Performance', 'Mentoring'],
    appointment: { inDays: 4, type: 'call', label: 'Call with the hiring manager', contact: 'Hugo (VP Engineering)' },
    ats: ats({
      score: 74, estimated: 88,
      critical: [
        kw('React', 'present', 'critical', 3, 'Well covered.'),
        kw('Next.js', 'partial', 'critical', 1, 'Only listed in skills, no project uses it.'),
        kw('Lead', 'partial', 'critical', 1, 'Mentoring is mentioned, leadership scope is not.'),
      ],
      important: [
        kw('Accessibility', 'missing', 'important', 0, 'Not mentioned.'),
        kw('Performance', 'missing', 'important', 0, 'No front-end performance work is described.'),
        kw('Mentoring', 'present', 'important', 1, 'Mentored 3 developers.'),
      ],
      recommendations: [
        { section: 'Experience — Ledgerly', issue: 'Make the leadership scope explicit.', before: 'Mentored 3 developers and ran the team\'s architecture reviews', after: 'Led a front-end squad of 3 developers: mentoring, code reviews and architecture decisions' },
        { section: 'Skills', issue: 'Accessibility and performance are core to this role.', after: 'Add a "Web quality" line: Core Web Vitals, WCAG 2.1, Lighthouse' },
      ],
      summary: 'Good foundation, but the CV undersells leadership and says nothing about accessibility or performance, both central here.',
    }),
  },
  {
    n: 3, company: 'Pixelforge', title: 'Full-Stack Developer — React / Node', status: 'applied', priority: 2,
    location: 'Lyon, France', workMode: 'onsite', contractType: 'CDI', salaryRange: '50–58k €', source: 'arbeitnow',
    path: ['lead', 'to_apply', 'applied'], startedDaysAgo: 9,
    description: 'Pixelforge is a 40-person studio building tools for game artists. Join our web team to ship features on our asset-management platform (React, Node.js, PostgreSQL, AWS).',
    keywords: ['React', 'Node.js', 'PostgreSQL', 'AWS'],
    appointment: { inDays: 6, type: 'follow_up', label: 'Follow up if no answer' },
    ats: ats({
      score: 81, estimated: 89,
      critical: [kw('React', 'present', 'critical', 3, 'Covered.'), kw('Node.js', 'present', 'critical', 3, 'Covered.'), kw('PostgreSQL', 'present', 'critical', 2, 'Covered.')],
      important: [kw('AWS', 'partial', 'important', 1, 'Certification only, no hands-on mention in a role.')],
      recommendations: [{ section: 'Experience — Ledgerly', issue: 'Show AWS in practice, not just as a certification.', after: 'Deployed the invoicing services on AWS (ECS, RDS) with GitHub Actions' }],
      summary: 'Solid match. Back the AWS certification with real usage to remove the only weak point.',
    }),
  },
  {
    n: 4, company: 'Quanta Health', title: 'Senior Software Engineer, Patient Platform', status: 'to_apply', priority: 1,
    location: 'Paris, France', workMode: 'hybrid', contractType: 'CDI', salaryRange: '70–80k €', source: 'freehire',
    path: ['lead', 'to_apply'], startedDaysAgo: 4,
    description: 'Quanta Health is building the patient-facing platform for a network of 120 clinics. Strong TypeScript, React and Node.js skills, plus experience with sensitive data and GDPR compliance.',
    keywords: ['TypeScript', 'React', 'Node.js', 'GDPR', 'Healthcare'],
    appointment: { inDays: 3, type: 'deadline', label: 'Application closes' },
    ats: ats({
      score: 68, estimated: 84,
      critical: [kw('TypeScript', 'present', 'critical', 4, 'Covered.'), kw('React', 'present', 'critical', 3, 'Covered.'), kw('GDPR', 'missing', 'critical', 0, 'Not mentioned; the posting insists on it.')],
      important: [kw('Healthcare', 'missing', 'important', 0, 'No domain experience shown.'), kw('Sensitive data', 'missing', 'important', 0, 'Invoicing data handling could be reframed.')],
      recommendations: [{ section: 'Experience — Ledgerly', issue: 'Invoicing data is sensitive too: say how you handled it.', after: 'Designed access control and audit logging for financial data, in line with GDPR requirements' }],
      summary: 'Technically aligned, but compliance and sensitive-data handling are missing. Worth tailoring a dedicated CV before applying.',
    }),
    cvId: CV_TAILORED_ID,
  },
  {
    n: 5, company: 'Orbital Logistics', title: 'Software Engineer (Node.js)', status: 'to_apply', priority: 2,
    location: 'Lyon, France', workMode: 'hybrid', contractType: 'CDI', source: 'france_travail',
    path: ['lead', 'to_apply'], startedDaysAgo: 3,
    description: 'Real-time tracking for 2,000 trucks across Europe. Node.js, PostgreSQL, Kafka. Experience with event-driven systems appreciated.',
    keywords: ['Node.js', 'PostgreSQL', 'Kafka', 'Event-driven'],
  },
  {
    n: 6, company: 'Tessera Bank', title: 'Front-End Engineer — Design System', status: 'lead', priority: 3,
    location: 'Paris, France', workMode: 'onsite', contractType: 'CDI', source: 'claude_cli',
    path: ['lead'], startedDaysAgo: 2,
    description: 'Own and evolve the bank\'s React design system used by 12 product teams.',
    keywords: ['React', 'Design system', 'Storybook'],
  },
  {
    n: 7, company: 'Lumen Studio', title: 'Product Engineer', status: 'lead', priority: 2,
    location: 'Remote (Europe)', workMode: 'remote', contractType: 'freelance', salaryRange: '550 €/day', source: 'arbeitnow',
    path: ['lead'], startedDaysAgo: 1,
    description: 'Small product team building a collaborative video editor in the browser. TypeScript, React, WebRTC.',
    keywords: ['TypeScript', 'React', 'WebRTC'],
  },
  {
    n: 8, company: 'Kitepay', title: 'Senior Back-End Engineer', status: 'offer', priority: 1,
    location: 'Lyon, France', workMode: 'hybrid', contractType: 'CDI', salaryRange: '68k € + equity', source: 'france_travail',
    path: ['lead', 'to_apply', 'applied', 'screening', 'interview', 'offer'], startedDaysAgo: 38,
    description: 'Payments infrastructure for European marketplaces. Node.js, PostgreSQL, Redis, strong testing culture.',
    keywords: ['Node.js', 'PostgreSQL', 'Redis', 'Payments'],
    appointment: { inDays: 5, type: 'deadline', label: 'Answer the offer' },
    ats: ats({
      score: 91, estimated: 94,
      critical: [kw('Node.js', 'present', 'critical', 3, 'Covered.'), kw('PostgreSQL', 'present', 'critical', 2, 'Covered.'), kw('Payments', 'present', 'critical', 2, 'Invoicing and payments API.')],
      important: [kw('Redis', 'present', 'important', 2, 'Covered.')],
      recommendations: [],
      summary: 'Excellent fit on every requirement.',
    }),
  },
  {
    n: 9, company: 'Coastline Travel', title: 'Full-Stack Engineer', status: 'rejected', priority: 2,
    location: 'Nantes, France', workMode: 'hybrid', contractType: 'CDI', source: 'freehire',
    path: ['lead', 'to_apply', 'applied', 'screening', 'rejected'], startedDaysAgo: 34,
    description: 'Booking platform for boutique hotels. Vue.js, Laravel, MySQL.',
    keywords: ['Vue.js', 'Laravel', 'MySQL'],
    note: 'Looking for Vue.js and Laravel seniority — not a fit.',
  },
  {
    n: 10, company: 'Verdant Foods', title: 'React Native Developer', status: 'rejected', priority: 3,
    location: 'Lyon, France', workMode: 'onsite', contractType: 'CDD', source: 'arbeitnow',
    path: ['lead', 'to_apply', 'applied', 'rejected'], startedDaysAgo: 22,
    description: 'Mobile ordering app for 300 grocery stores. React Native, TypeScript.',
    keywords: ['React Native', 'TypeScript', 'Mobile'],
  },
  {
    n: 11, company: 'Brightpath Learning', title: 'Senior JavaScript Engineer', status: 'applied', priority: 2,
    location: 'Remote (France)', workMode: 'remote', contractType: 'CDI', salaryRange: '58–66k €', source: 'claude_cli',
    path: ['lead', 'to_apply', 'applied'], startedDaysAgo: 12,
    description: 'EdTech platform used by 400 schools. React, Node.js, GraphQL. You will lead the migration to TypeScript.',
    keywords: ['React', 'Node.js', 'GraphQL', 'TypeScript migration'],
    ats: ats({
      score: 83, estimated: 90,
      critical: [kw('React', 'present', 'critical', 3, 'Covered.'), kw('GraphQL', 'present', 'critical', 1, 'GraphQL API at Mobiquo.'), kw('Node.js', 'present', 'critical', 3, 'Covered.')],
      important: [kw('TypeScript migration', 'partial', 'important', 1, 'You did an AngularJS→React migration; say it was also a TS migration if true.')],
      recommendations: [{ section: 'Experience — Mobiquo', issue: 'Highlight migration experience, central to this role.', before: 'Migrated an AngularJS application to React with zero downtime', after: 'Led the incremental migration of an AngularJS codebase to React and TypeScript, with zero downtime' }],
      summary: 'Strong fit. Emphasising migration experience would make the CV stand out.',
    }),
  },
  {
    n: 12, company: 'Sable Security', title: 'Software Engineer, Web Console', status: 'archived', priority: 3,
    location: 'Paris, France', workMode: 'onsite', contractType: 'CDI', source: 'france_travail',
    path: ['lead', 'archived'], startedDaysAgo: 30,
    description: 'Web console for a network-security product. Angular, Java.',
    keywords: ['Angular', 'Java'],
  },
];

function buildJob(spec, now) {
  const id = uuid('10000000', spec.n);
  const start = now - spec.startedDaysAgo * DAY;
  // Spread the status transitions over the job's lifetime so Insights' funnel gets
  // realistic per-stage durations.
  const step = spec.path.length > 1 ? (spec.startedDaysAgo * DAY * 0.85) / (spec.path.length - 1) : 0;
  const events = spec.path.slice(1).map((to, i) => ({
    id: uuid(`2${String(spec.n).padStart(2, '0')}00000`, i + 1),
    at: new Date(start + step * (i + 1)).toISOString(),
    type: 'status_change',
    from: spec.path[i],
    to,
  }));
  if (spec.note) {
    events.push({ id: uuid(`2${String(spec.n).padStart(2, '0')}00000`, 99), at: new Date(now - DAY).toISOString(), type: 'note', comment: spec.note });
  }
  const appliedEvent = events.find((e) => e.to === 'applied');
  const appointments = spec.appointment
    ? [{
        id: uuid(`3${String(spec.n).padStart(2, '0')}00000`, 1),
        at: new Date(now + spec.appointment.inDays * DAY + 10 * HOUR - (now % DAY)).toISOString(),
        type: spec.appointment.type,
        label: spec.appointment.label,
        ...(spec.appointment.contact ? { contact: spec.appointment.contact } : {}),
        done: false,
        createdAt: new Date(now - DAY).toISOString(),
      }]
    : [];
  const cvId = spec.ats ? (spec.cvId ?? CV_ID) : undefined;
  return {
    id,
    company: spec.company,
    title: spec.title,
    status: spec.status,
    priority: spec.priority,
    location: spec.location,
    workMode: spec.workMode,
    contractType: spec.contractType,
    ...(spec.salaryRange ? { salaryRange: spec.salaryRange } : {}),
    url: `https://example.com/jobs/${spec.company.toLowerCase().replace(/\W+/g, '-')}`,
    source: spec.source,
    descriptionRaw: spec.description,
    keywords: spec.keywords,
    ...(cvId ? { cvId, ats: spec.ats, atsComputedAt: new Date(start + DAY).toISOString() } : {}),
    submitted: Boolean(appliedEvent),
    ...(appliedEvent ? { submittedAt: appliedEvent.at, appliedAt: appliedEvent.at } : {}),
    ...(appointments.length ? { nextActionAt: appointments[0].at, nextActionLabel: appointments[0].label } : {}),
    ...(spec.note ? { notes: spec.note } : {}),
    events,
    appointments,
    createdAt: new Date(start).toISOString(),
    updatedAt: new Date(events.at(-1)?.at ?? start).toISOString(),
  };
}

const sig = (label, polarity) => ({ label, polarity });

// Discovery candidates: mostly fresh, with a spread of fits/sources so the review list,
// the source-yield chart and the signal themes all have something to show.
const CANDIDATES = [
  { n: 1, title: 'Senior Full-Stack Engineer', company: 'Fernhill Robotics', location: 'Lyon (69)', department: '69', portal: 'france_travail', contractType: 'CDI', salaryRange: '58–68k €', score: 92, hoursAgo: 3, signals: [sig('CV aligned', 'positive'), sig('TypeScript', 'positive'), sig('Playwright', 'positive'), sig('Hybrid', 'neutral')] },
  { n: 2, title: 'Staff Engineer, Web Platform', company: 'Copperleaf', location: 'Remote', isRemote: true, portal: 'claude_cli', contractType: 'CDI', score: 88, hoursAgo: 5, signals: [sig('CV aligned', 'positive'), sig('React', 'positive'), sig('Remote', 'positive'), sig('Staff level', 'neutral')] },
  { n: 3, title: 'Full-Stack Engineer (TypeScript)', company: 'Mapleworks', location: 'Villeurbanne (69)', department: '69', portal: 'freehire', contractType: 'CDI', salaryRange: '55–62k €', score: 84, hoursAgo: 8, signals: [sig('Node.js', 'positive'), sig('PostgreSQL', 'positive'), sig('Scale-up', 'neutral')] },
  { n: 4, title: 'Senior React Developer', company: 'Opaline Media', location: 'Lyon (69)', department: '69', portal: 'arbeitnow', contractType: 'CDI', score: 79, hoursAgo: 14, signals: [sig('React', 'positive'), sig('Onsite only', 'negative'), sig('Media', 'neutral')] },
  { n: 5, title: 'Software Engineer — Developer Experience', company: 'Gridline', location: 'Remote', isRemote: true, portal: 'claude_cli', contractType: 'CDI', score: 77, hoursAgo: 20, signals: [sig('Testing culture', 'positive'), sig('CI/CD', 'positive'), sig('Go required', 'negative')] },
  { n: 6, title: 'Back-End Engineer Node.js', company: 'Harbor Freight Tech', location: 'Grenoble (38)', department: '38', portal: 'france_travail', contractType: 'CDI', score: 71, hoursAgo: 26, signals: [sig('Node.js', 'positive'), sig('Relocation needed', 'negative')] },
  { n: 7, title: 'Lead Developer JavaScript', company: 'Studio Ardoise', location: 'Lyon (69)', department: '69', portal: 'france_travail', contractType: 'CDI', score: 66, hoursAgo: 30, signals: [sig('Lead role', 'positive'), sig('Legacy stack', 'negative'), sig('Agency', 'neutral')] },
  { n: 8, title: 'Full-Stack Developer', company: 'Cobalt Insurance', location: 'Paris (75)', department: '75', portal: 'freehire', contractType: 'CDI', score: 61, hoursAgo: 40, signals: [sig('React', 'positive'), sig('Java back-end', 'negative'), sig('Onsite only', 'negative')] },
  { n: 9, title: 'Frontend Engineer (Vue.js)', company: 'Petalwise', location: 'Lyon (69)', department: '69', portal: 'arbeitnow', contractType: 'CDI', score: 52, hoursAgo: 46, signals: [sig('Vue.js, not React', 'negative'), sig('Product company', 'positive')] },
  { n: 10, title: 'Développeur Full-Stack (H/F)', company: 'ProTalent Conseil', location: 'Lyon (69)', department: '69', portal: 'france_travail', contractType: 'CDD', score: 41, hoursAgo: 50, status: 'dismissed', dismissReason: 'Staffing agency, no client named', signals: [sig('Staffing agency', 'negative'), sig('Short contract', 'negative')] },
  { n: 11, title: 'PHP Developer', company: 'Webmakers SARL', location: 'Saint-Étienne (42)', department: '42', portal: 'france_travail', contractType: 'CDI', score: 28, hoursAgo: 52, status: 'dismissed', signals: [sig('PHP stack', 'negative'), sig('Junior level', 'negative')] },
  { n: 12, title: 'Data Engineer', company: 'Lattice Analytics', location: 'Remote', isRemote: true, portal: 'claude_cli', contractType: 'CDI', score: 34, hoursAgo: 60, status: 'dismissed', signals: [sig('Different role', 'negative'), sig('Remote', 'positive')] },
  { n: 13, title: 'Senior Full-Stack Engineer (TypeScript)', company: 'Northwind Analytics', location: 'Lyon (69)', department: '69', portal: 'france_travail', contractType: 'CDI', score: 90, hoursAgo: 26 * 24, status: 'imported', importedJob: 1, signals: [sig('CV aligned', 'positive'), sig('Playwright', 'positive')] },
  { n: 14, title: 'Lead Front-End Engineer', company: 'Helio Energy', location: 'Remote', isRemote: true, portal: 'claude_cli', contractType: 'CDI', score: 82, hoursAgo: 18 * 24, status: 'imported', importedJob: 2, signals: [sig('React', 'positive'), sig('Remote', 'positive')] },
  { n: 15, title: 'Full-Stack Developer — React / Node', company: 'Pixelforge', location: 'Lyon (69)', department: '69', portal: 'arbeitnow', contractType: 'CDI', score: 80, hoursAgo: 9 * 24, status: 'imported', importedJob: 3, signals: [sig('React', 'positive'), sig('Onsite only', 'negative')] },
  { n: 16, title: 'Senior Back-End Engineer', company: 'Kitepay', location: 'Lyon (69)', department: '69', portal: 'france_travail', contractType: 'CDI', score: 89, hoursAgo: 38 * 24, status: 'imported', importedJob: 8, signals: [sig('CV aligned', 'positive'), sig('Payments', 'positive')] },
  { n: 17, title: 'Senior Software Engineer, Patient Platform', company: 'Quanta Health', location: 'Paris (75)', department: '75', portal: 'freehire', contractType: 'CDI', score: 74, hoursAgo: 4 * 24, status: 'imported', importedJob: 4, signals: [sig('TypeScript', 'positive'), sig('GDPR required', 'neutral')] },
];

// Older, already-reviewed postings. They sit in the Dismissed tab (so the Discovery
// screenshot's New tab stays the hand-written list above), but give Insights enough
// volume to render: lib/insightsDiscovery.ts hides per-portal yield below 10 candidates
// per portal and the import rate below 5 reviewed per tier.
const BACKLOG_PORTALS = { france_travail: 3, claude_cli: 6, arbeitnow: 7, freehire: 7 };
const BACKLOG_TITLES = ['Full-Stack Developer', 'Frontend Developer', 'Node.js Developer', 'Software Engineer', 'JavaScript Developer', 'Web Developer', 'Tech Lead'];
const BACKLOG_COMPANIES = ['Alderbank', 'Brisk Labs', 'Cinder & Co', 'Dovetail Apps', 'Emberly', 'Foxglove IT', 'Granite Works', 'Hollow Pine', 'Ironleaf', 'Juniper Data', 'Kestrel Soft', 'Lark Systems'];
const BACKLOG_REASONS = [
  ['Salary below my target', [sig('CV aligned', 'positive'), sig('Low salary', 'negative')]],
  ['Onsite five days a week', [sig('React', 'positive'), sig('Onsite only', 'negative')]],
  ['Staffing agency', [sig('Staffing agency', 'negative')]],
  ['Angular, not React', [sig('Tech stack mismatch', 'negative')]],
  [undefined, [sig('Junior level', 'negative'), sig('Short contract', 'negative')]],
  ['Too far from Lyon', [sig('Node.js', 'positive'), sig('Relocation needed', 'negative')]],
];
const BACKLOG_SCORES = [82, 77, 68, 61, 55, 49, 38, 31, 72, 64, 58, 26];
let backlogN = 100;
for (const [portal, count] of Object.entries(BACKLOG_PORTALS)) {
  for (let i = 0; i < count; i++) {
    const n = backlogN++;
    const [dismissReason, signals] = BACKLOG_REASONS[n % BACKLOG_REASONS.length];
    const remote = n % 4 === 0;
    CANDIDATES.push({
      n,
      title: BACKLOG_TITLES[n % BACKLOG_TITLES.length],
      company: BACKLOG_COMPANIES[n % BACKLOG_COMPANIES.length],
      location: remote ? 'Remote' : n % 3 === 0 ? 'Paris (75)' : 'Lyon (69)',
      ...(remote ? { isRemote: true } : { department: n % 3 === 0 ? '75' : '69' }),
      portal,
      contractType: n % 5 === 0 ? 'CDD' : 'CDI',
      score: BACKLOG_SCORES[n % BACKLOG_SCORES.length],
      hoursAgo: 72 + (n - 100) * 11,
      status: 'dismissed',
      ...(dismissReason ? { dismissReason } : {}),
      signals,
    });
  }
}

function fitFromScore(score) {
  // Mirrors server/scrapers/scraperFit.js's default thresholds.
  if (score >= 75) return 'high';
  if (score >= 45) return 'medium';
  return 'low';
}

function buildCandidate(c, now) {
  const seen = new Date(now - c.hoursAgo * HOUR).toISOString();
  const fingerprint = `demo:${c.n}`;
  return {
    id: uuid('40000000', c.n),
    dedupeKey: `${c.company}-${c.title}`.toLowerCase().replace(/\W+/g, '-'),
    fingerprint,
    externalId: `demo-${c.n}`,
    portal: c.portal,
    title: c.title,
    company: c.company,
    location: c.location,
    ...(c.department ? { department: c.department } : {}),
    isRemote: Boolean(c.isRemote),
    contractType: c.contractType,
    ...(c.salaryRange ? { salaryRange: c.salaryRange } : {}),
    url: `https://example.com/postings/${c.n}`,
    postedDate: seen.slice(0, 10),
    descriptionRaw: `${c.company} is hiring a ${c.title}. (Sample posting from the Sur-Mesure demo dataset.)`,
    fit: fitFromScore(c.score),
    score: c.score,
    signals: c.signals,
    status: c.status ?? 'new',
    ...(c.dismissReason ? { dismissReason: c.dismissReason } : {}),
    ...(c.importedJob ? { importedJobId: uuid('10000000', c.importedJob) } : {}),
    firstSeenAt: seen,
    lastSeenAt: seen,
    // Leave the freshest ones unviewed so the Discovery nav badge shows a count.
    ...(c.hoursAgo > 12 || c.status ? { viewedAt: seen } : {}),
    updatedAt: seen,
  };
}

const AI_CALLS = [
  { op: 'search_all', provider: 'claude_cli', model: 'claude-sonnet-5-5', ms: 94000, tokens: [18200, 4100], cost: 0.21, hoursAgo: 2 },
  { op: 'expand_keywords', provider: 'claude_cli', model: 'claude-haiku-5-5', ms: 4100, tokens: [820, 240], cost: 0.002, hoursAgo: 2.1 },
  { op: 'qualify', provider: 'claude_cli', model: 'claude-haiku-5-5', ms: 21000, tokens: [9400, 1800], cost: 0.018, hoursAgo: 1.9 },
  { op: 'analyze_ats', provider: 'gemini', model: 'gemini-3.1-flash-lite', ms: 6800, tokens: [5200, 1400], hoursAgo: 5 },
  { op: 'analyze_ats', provider: 'claude', model: 'claude-sonnet-5-5', ms: 11200, tokens: [5100, 1650], hoursAgo: 28 },
  { op: 'extract_job', provider: 'gemini', model: 'gemini-3.1-flash-lite', ms: 2400, tokens: [1900, 420], hoursAgo: 30 },
  { op: 'generate_application_text', provider: 'claude', model: 'claude-sonnet-5-5', ms: 9300, tokens: [3600, 900], hoursAgo: 31 },
  { op: 'evaluate_experience_matches', provider: 'claude_cli', model: 'claude-haiku-5-5', ms: 7400, tokens: [2900, 610], cost: 0.004, hoursAgo: 32 },
  { op: 'parse_cv', provider: 'gemini', model: 'gemini-3.1-flash-lite', ms: 8900, tokens: [6400, 2100], hoursAgo: 72 },
  { op: 'analyze_ats', provider: 'gemini', model: 'gemini-3.1-flash-lite', ms: 3100, tokens: [5000, 0], hoursAgo: 49, error: { message: 'Response blocked: RECITATION', finishReason: 'RECITATION' } },
  { op: 'qualify', provider: 'claude_cli', model: 'claude-haiku-5-5', ms: 19800, tokens: [8800, 1700], cost: 0.017, hoursAgo: 26 },
  { op: 'search_all', provider: 'claude_cli', model: 'claude-sonnet-5-5', ms: 121000, tokens: [22100, 5200], cost: 0.27, hoursAgo: 26.2 },
];

function buildAiCall(c, i, now) {
  const [promptTokens, completionTokens] = c.tokens;
  return {
    id: uuid('50000000', i + 1),
    createdAt: new Date(now - c.hoursAgo * HOUR).toISOString(),
    provider: c.provider,
    operation: c.op,
    model: c.model,
    durationMs: c.ms,
    status: c.error ? 'error' : 'success',
    ...(c.error ? { errorMessage: c.error.message, finishReason: c.error.finishReason } : { finishReason: c.provider === 'gemini' ? 'STOP' : 'end_turn' }),
    promptTokens,
    completionTokens,
    totalTokens: promptTokens + completionTokens,
    ...(c.cost !== undefined ? { costUsd: c.cost } : {}),
    prompt: `(Demo) ${c.op} prompt — sample data, no real AI call was made.`,
    ...(c.error ? {} : { responseText: `(Demo) ${c.op} response.` }),
  };
}

const COMPANY_INFO = {
  'Northwind Analytics': { size: '51-200', remoteFriendly: true },
  'Helio Energy': { size: '201-1000', remoteFriendly: true, frenchTech120: true },
  Pixelforge: { size: '11-50' },
  'Quanta Health': { size: '201-1000', next40: true },
  Kitepay: { size: '51-200', remoteFriendly: true },
  'Tessera Bank': { size: '1000+' },
};

/**
 * @param {number} [now] epoch ms the relative dates are computed from
 */
export function buildDemoData(now = Date.now()) {
  const tailored = structuredClone(cvData);
  tailored.personalInfo.summary.en += ' Experienced with sensitive financial data and GDPR-compliant access control.';

  const cvs = [
    { id: CV_ID, label: 'Alex Moreau — Full-Stack (EN)', language: 'en', tags: ['main'], data: cvData },
    { id: CV_TAILORED_ID, label: 'Alex Moreau — Quanta Health', language: 'en', tags: ['tailored'], data: tailored },
  ].map((cv, i) => ({
    ...cv,
    contentHash: sha256Json(cv.data),
    createdAt: now - (40 - i * 36) * DAY,
    updatedAt: now - (10 - i * 7) * DAY,
  }));
  const hashById = Object.fromEntries(cvs.map((cv) => [cv.id, cv.contentHash]));

  const jobs = JOBS.map((spec) => {
    const job = buildJob(spec, now);
    return job.cvId ? { ...job, cvContentHash: hashById[job.cvId] } : job;
  });

  const companies = Object.entries(COMPANY_INFO).map(([name, info], i) => ({
    id: uuid('60000000', i + 1),
    name,
    website: `https://example.com/${name.toLowerCase().replace(/\W+/g, '-')}`,
    location: jobs.find((j) => j.company === name)?.location,
    ...info,
    createdAt: new Date(now - 30 * DAY).toISOString(),
    updatedAt: new Date(now - 30 * DAY).toISOString(),
  }));

  return {
    cvs,
    jobs,
    companies,
    scrapedJobs: CANDIDATES.map((c) => buildCandidate(c, now)),
    aiCalls: AI_CALLS.map((c, i) => buildAiCall(c, i, now)),
    preferences: {
      jobTitles: ['Senior Full-Stack Engineer', 'Lead Front-End Engineer', 'Senior Software Engineer'],
      locations: ['Lyon', 'Remote'],
      workModes: ['hybrid', 'remote'],
      minGrossAnnualSalary: 55000,
      cvId: CV_ID,
      enabledPortals: ['france_travail', 'arbeitnow', 'freehire', 'claude_cli'],
      updatedAt: new Date(now - 20 * DAY).toISOString(),
    },
  };
}

export const DEMO_IDS = { CV_ID, CV_TAILORED_ID, firstJobId: uuid('10000000', 1) };
