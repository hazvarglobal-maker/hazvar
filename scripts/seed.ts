import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';

/**
 * HAZVAR Projects — Seed Script
 * Generates 20 realistic worker records + 5 lead records + activity log entries.
 * Run with: npx ts-node --project tsconfig.scripts.json scripts/seed.ts
 *
 * ⚠️ This writes directly to local /data files.
 *    Clearly marked demo data — easy to remove before production.
 */

const DATA_DIR = path.join(__dirname, '..', 'data');

function now(): string {
  return new Date().toISOString();
}

function pastDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
}

const FIRST_NAMES = [
  'Ahmed', 'Sara', 'Muhammad', 'Fatima', 'Ali', 'Ayesha', 'Hassan',
  'Zainab', 'Bilal', 'Hira', 'Usman', 'Maryam', 'Omar', 'Sana',
  'Hamza', 'Noor', 'Ibrahim', 'Rabia', 'Saad', 'Amna',
];

const LAST_NAMES = [
  'Khan', 'Ahmed', 'Hassan', 'Ali', 'Malik', 'Raza', 'Shah',
  'Hussain', 'Iqbal', 'Butt', 'Chaudhry', 'Siddiqui', 'Mirza',
  'Qureshi', 'Javed', 'Aslam', 'Farooq', 'Tariq', 'Nasir', 'Rashid',
];

const CITIES = [
  'Lahore', 'Karachi', 'Islamabad', 'Faisalabad', 'Rawalpindi',
  'Peshawar', 'Multan', 'Quetta', 'Sialkot', 'Hyderabad',
];

const UNIVERSITIES = [
  'LUMS', 'NUST', 'FAST-NUCES', 'UET Lahore', 'COMSATS', 'GIK Institute',
  'UCP', 'NED University', 'Punjab University', 'IBA Karachi',
  'PIEAS', 'Air University', 'BZU Multan', 'UET Peshawar', 'UoL',
];

const DEGREES = [
  'BSc Computer Science', 'BSc Electrical Engineering', 'BSc Mechanical Engineering',
  'BSc Software Engineering', 'BSc Civil Engineering', 'BS Data Science',
  'BSc Electronics', 'BBA', 'BSc AI & ML', 'BSc Chemical Engineering',
];

const DOMAINS = [
  'software-dev', 'web-dev', 'mobile-dev', 'ai-ml', 'data-science',
  'electrical-eng', 'mechanical-eng', 'civil-eng', 'electronics',
  'graphic-design', 'marketing', 'content-writing', 'biomedical',
  'architecture', 'finance-business',
];

const SUBFIELDS: Record<string, string[]> = {
  'software-dev': ['desktop-apps', 'backend-apis', 'devops-ci-cd', 'cloud-computing'],
  'web-dev': ['frontend-dev', 'full-stack', 'ecommerce', 'pwa'],
  'mobile-dev': ['android-dev', 'flutter', 'react-native'],
  'ai-ml': ['machine-learning', 'deep-learning', 'nlp', 'computer-vision'],
  'data-science': ['data-analysis', 'data-visualization', 'big-data'],
  'electrical-eng': ['embedded-systems', 'iot', 'power-systems', 'pcb-design'],
  'mechanical-eng': ['cad-cam', 'fea-cfd', 'robotics-mech'],
  'graphic-design': ['ui-ux', 'logo-branding', 'motion-graphics'],
  'marketing': ['seo-sem', 'social-media', 'content-marketing'],
};

const SKILLS_POOL = [
  'Python', 'JavaScript', 'TypeScript', 'React', 'Node.js', 'Next.js',
  'Java', 'C++', 'Flutter', 'Django', 'FastAPI', 'TensorFlow',
  'PyTorch', 'MATLAB', 'SolidWorks', 'AutoCAD', 'Figma', 'Adobe XD',
  'SQL', 'PostgreSQL', 'MongoDB', 'AWS', 'Docker', 'Git',
  'Power BI', 'Tableau', 'Arduino', 'Raspberry Pi', 'PLC Programming',
  'Revit', 'Photoshop', 'Illustrator', 'Premiere Pro',
];

const TOOLS_POOL = [
  'VS Code', 'IntelliJ IDEA', 'PyCharm', 'Android Studio', 'Xcode',
  'Postman', 'GitHub', 'Jira', 'Trello', 'Slack', 'Notion',
  'Figma', 'Canva', 'Blender', 'MATLAB Simulink',
];

const STATUSES = ['New', 'Under Review', 'Shortlisted', 'Approved', 'Active', 'On Hold'] as const;
const EXP_LEVELS = ['Beginner', 'Intermediate', 'Experienced'] as const;
const AVAILABILITIES = ['Part-time', 'Full-time', 'Project-based'] as const;
const ARRANGEMENTS = ['Remote', 'On-site', 'Hybrid'] as const;

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickN<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

function generateWorker(index: number) {
  const firstName = FIRST_NAMES[index % FIRST_NAMES.length];
  const lastName = LAST_NAMES[(index * 7) % LAST_NAMES.length];
  const fullName = `${firstName} ${lastName}`;
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${index}@email.com`;
  const primaryDomain = DOMAINS[index % DOMAINS.length];
  const additionalDomains = pickN(DOMAINS.filter(d => d !== primaryDomain), Math.floor(Math.random() * 3));
  const subs = SUBFIELDS[primaryDomain] ?? [];
  const daysAgo = Math.floor(Math.random() * 90);

  return {
    id: uuidv4(),
    createdAt: pastDate(daysAgo),
    updatedAt: pastDate(Math.max(0, daysAgo - Math.floor(Math.random() * 10))),
    fullName,
    email,
    whatsapp: `+923${Math.floor(100000000 + Math.random() * 900000000)}`,
    city: pick(CITIES),
    country: 'Pakistan',
    university: pick(UNIVERSITIES),
    degree: pick(DEGREES),
    department: pick(['Computer Science', 'Electrical Engineering', 'Mechanical Engineering', 'Business']),
    currentSemester: Math.random() > 0.5 ? `${Math.ceil(Math.random() * 8)}` : undefined,
    graduationYear: `${2024 + Math.ceil(Math.random() * 3)}`,
    primaryDomain,
    additionalDomains,
    subfields: pickN(subs, Math.min(subs.length, Math.ceil(Math.random() * 3))),
    specialization: pick(['Full-Stack Development', 'Machine Learning', 'Embedded Systems', 'UI/UX Design', 'Data Analytics', 'CAD Design', 'Digital Marketing', '']),
    technicalSkills: pickN(SKILLS_POOL, 3 + Math.floor(Math.random() * 5)),
    softwareTools: pickN(TOOLS_POOL, 2 + Math.floor(Math.random() * 4)),
    experienceLevel: pick([...EXP_LEVELS]),
    previousProjects: Math.random() > 0.4 ? `Worked on ${Math.ceil(Math.random() * 5)} projects including a ${pick(['web app', 'mobile app', 'IoT system', 'ML model', 'design system', 'dashboard'])}.` : undefined,
    portfolioLink: Math.random() > 0.6 ? `https://github.com/${firstName.toLowerCase()}${lastName.toLowerCase()}` : '',
    availability: pick([...AVAILABILITIES]),
    workArrangement: pick([...ARRANGEMENTS]),
    expectedCharges: Math.random() > 0.5 ? `PKR ${pick(['5,000', '10,000', '15,000', '20,000', '25,000', '50,000'])}/month` : undefined,
    shortIntro: `Hi, I am ${fullName}. I am passionate about ${primaryDomain.replace(/-/g, ' ')} and looking to collaborate on exciting projects.`,
    consentGiven: true,
    consentTimestamp: pastDate(daysAgo),
    editTokenHash: crypto.createHash('sha256').update(crypto.randomBytes(32).toString('hex')).digest('hex'),
    status: pick([...STATUSES]),
    rating: Math.random() > 0.5 ? Math.ceil(Math.random() * 5) : undefined,
    tags: pickN(['Responsive', 'Quick Learner', 'Team Player', 'Self-Motivated', 'Creative', 'Detail-Oriented'], Math.floor(Math.random() * 3)),
    adminNotes: Math.random() > 0.6 ? [{
      id: uuidv4(),
      note: pick(['Good communication skills.', 'Strong portfolio.', 'Follow up next week.', 'Assigned to Project Alpha.']),
      timestamp: pastDate(Math.max(0, daysAgo - 5)),
    }] : [],
    assignedProjects: [],
    communicationLog: [],
    changeHistory: [],
  };
}

function generateLead(index: number) {
  const names = ['Arslan Tariq', 'Nadia Khalid', 'Kamran Sheikh', 'Saima Javed', 'Faisal Awan'];
  const titles = [
    'E-Commerce Platform for Textile Business',
    'AI-Powered Student Attendance System',
    'IoT-Based Smart Farming Dashboard',
    'Corporate Website Redesign',
    'Mobile App for Food Delivery Startup',
  ];
  const descs = [
    'We need a full-stack e-commerce platform with payment integration, inventory management, and a customer portal. Must support both Urdu and English.',
    'Build an AI attendance system using facial recognition for a university campus with 5000+ students. Need mobile + web dashboard.',
    'Develop a dashboard that integrates with IoT sensors for monitoring soil moisture, weather, and crop health data in real-time.',
    'Complete redesign of our corporate website with modern UI, blog, team page, and contact form. Must be SEO optimized.',
    'Cross-platform mobile app with real-time order tracking, payment gateway, restaurant panel, and delivery rider app.',
  ];
  const orgs = ['Textile Hub Pvt Ltd', '', 'AgriTech Solutions', 'Nexus Corp', 'FoodieExpress'];
  const statuses = ['New', 'Contacted', 'Quoted', 'In Progress', 'Delivered'] as const;
  const priorities = ['Low', 'Medium', 'High'] as const;
  const daysAgo = Math.floor(Math.random() * 60);

  return {
    id: uuidv4(),
    createdAt: pastDate(daysAgo),
    updatedAt: pastDate(Math.max(0, daysAgo - 5)),
    referenceId: `HVL-${Date.now().toString(36).toUpperCase().slice(-4)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
    name: names[index],
    organization: orgs[index] || undefined,
    email: `${names[index].split(' ')[0].toLowerCase()}@${(orgs[index] || 'gmail').replace(/\s/g, '').toLowerCase()}.com`,
    whatsapp: `+923${Math.floor(100000000 + Math.random() * 900000000)}`,
    countryCity: pick(['Lahore, Pakistan', 'Karachi, Pakistan', 'Islamabad, Pakistan', 'Dubai, UAE', 'London, UK']),
    projectTitle: titles[index],
    domains: pickN(DOMAINS, 1 + Math.floor(Math.random() * 3)),
    projectDescription: descs[index],
    budget: pick(['PKR 50,000 - 100,000', 'PKR 100,000 - 250,000', 'PKR 250,000 - 500,000', 'Negotiable', '']),
    deadline: Math.random() > 0.3 ? new Date(Date.now() + (30 + Math.floor(Math.random() * 90)) * 86400000).toISOString().split('T')[0] : undefined,
    priority: pick([...priorities]),
    attachments: [],
    consentGiven: true,
    consentTimestamp: pastDate(daysAgo),
    status: statuses[index],
    adminNotes: Math.random() > 0.5 ? [{ id: uuidv4(), note: 'Discussed scope on call.', timestamp: pastDate(Math.max(0, daysAgo - 3)) }] : [],
    statusHistory: [{ status: 'New', timestamp: pastDate(daysAgo), changedBy: 'system' }],
    assignedWorkers: [],
  };
}

function generateActivity(workers: { id: string; fullName: string; createdAt: string }[], leads: { id: string; name: string; projectTitle: string; createdAt: string }[]) {
  const entries: Array<Record<string, unknown>> = [];

  for (const w of workers) {
    entries.push({
      id: uuidv4(),
      timestamp: w.createdAt,
      type: 'worker_registered',
      targetId: w.id,
      targetType: 'worker',
      description: `New worker registered: ${w.fullName}`,
    });
  }

  for (const l of leads) {
    entries.push({
      id: uuidv4(),
      timestamp: l.createdAt,
      type: 'lead_submitted',
      targetId: l.id,
      targetType: 'lead',
      description: `New project submitted: ${l.projectTitle} by ${l.name}`,
    });
  }

  return entries.sort((a, b) => new Date(b.timestamp as string).getTime() - new Date(a.timestamp as string).getTime());
}

// --- Main ---
function main() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

  console.log('🌱 Seeding HAZVAR Projects data...\n');

  const workers = Array.from({ length: 20 }, (_, i) => generateWorker(i));
  const leads = Array.from({ length: 5 }, (_, i) => generateLead(i));
  const activity = generateActivity(workers, leads);

  fs.writeFileSync(path.join(DATA_DIR, 'workers.json'), JSON.stringify(workers, null, 2));
  console.log(`  ✅ ${workers.length} workers`);

  fs.writeFileSync(path.join(DATA_DIR, 'leads.json'), JSON.stringify(leads, null, 2));
  console.log(`  ✅ ${leads.length} leads`);

  fs.writeFileSync(path.join(DATA_DIR, 'activity-log.json'), JSON.stringify(activity, null, 2));
  console.log(`  ✅ ${activity.length} activity log entries`);

  fs.writeFileSync(path.join(DATA_DIR, 'projects.json'), JSON.stringify([], null, 2));
  console.log(`  ✅ 0 projects (empty)`);

  console.log('\n🎉 Seed complete! Start the dev server: npm run dev');
  console.log('   Admin login: use the ADMIN_PASSWORD from your .env.local');
}

main();
