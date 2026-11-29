// HAZVAR Projects — Domain & Subfield Definitions
// Source of truth for the domain explorer and all form selectors.
// TODO: Replace placeholder copy with official content when available.

export interface Subfield {
  id: string;
  label: string;
}

export interface Domain {
  id: string;
  label: string;
  icon: string; // lucide-react icon name
  color: string; // Tailwind color class for accent
  description: string;
  subfields: Subfield[];
}

export const DOMAINS: Domain[] = [
  {
    id: 'software-dev',
    label: 'Software Development',
    icon: 'Code2',
    color: 'from-blue-500 to-cyan-500',
    description: 'Desktop, web backend, APIs, system software and enterprise solutions.',
    subfields: [
      { id: 'desktop-apps', label: 'Desktop Applications' },
      { id: 'backend-apis', label: 'Backend APIs & Microservices' },
      { id: 'system-programming', label: 'System Programming' },
      { id: 'database-design', label: 'Database Design & Optimization' },
      { id: 'devops-ci-cd', label: 'DevOps & CI/CD' },
      { id: 'cloud-computing', label: 'Cloud Computing (AWS/GCP/Azure)' },
      { id: 'open-source', label: 'Open Source Contributions' },
    ],
  },
  {
    id: 'web-dev',
    label: 'Web Development',
    icon: 'Globe',
    color: 'from-indigo-500 to-purple-500',
    description: 'Modern web applications, e-commerce, CMS, and progressive web apps.',
    subfields: [
      { id: 'frontend-dev', label: 'Frontend Development (React/Next/Vue)' },
      { id: 'full-stack', label: 'Full-Stack Development' },
      { id: 'ecommerce', label: 'E-Commerce Platforms' },
      { id: 'cms', label: 'CMS & WordPress' },
      { id: 'jamstack', label: 'JAMstack & Static Sites' },
      { id: 'web3', label: 'Web3 & Blockchain Frontends' },
      { id: 'pwa', label: 'Progressive Web Apps' },
    ],
  },
  {
    id: 'mobile-dev',
    label: 'Mobile Development',
    icon: 'Smartphone',
    color: 'from-green-500 to-emerald-500',
    description: 'iOS, Android and cross-platform mobile applications.',
    subfields: [
      { id: 'android-dev', label: 'Android Development (Kotlin/Java)' },
      { id: 'ios-dev', label: 'iOS Development (Swift)' },
      { id: 'react-native', label: 'React Native' },
      { id: 'flutter', label: 'Flutter' },
      { id: 'mobile-ui-ux', label: 'Mobile UI/UX Design' },
      { id: 'mobile-backend', label: 'Mobile Backend (Firebase/Supabase)' },
    ],
  },
  {
    id: 'ai-ml',
    label: 'Artificial Intelligence & ML',
    icon: 'Brain',
    color: 'from-violet-500 to-purple-600',
    description: 'Machine learning, deep learning, NLP, computer vision and AI-driven automation.',
    subfields: [
      { id: 'machine-learning', label: 'Machine Learning' },
      { id: 'deep-learning', label: 'Deep Learning (CNNs, RNNs, Transformers)' },
      { id: 'nlp', label: 'Natural Language Processing (NLP)' },
      { id: 'computer-vision', label: 'Computer Vision' },
      { id: 'generative-ai', label: 'Generative AI (LLMs, Diffusion)' },
      { id: 'reinforcement-learning', label: 'Reinforcement Learning' },
      { id: 'mlops', label: 'MLOps & Model Deployment' },
      { id: 'ai-automation', label: 'AI Automation & Agents' },
    ],
  },
  {
    id: 'data-science',
    label: 'Data Science & Analytics',
    icon: 'BarChart3',
    color: 'from-orange-500 to-amber-500',
    description: 'Data engineering, visualization, business intelligence and statistical analysis.',
    subfields: [
      { id: 'data-analysis', label: 'Data Analysis & Statistics' },
      { id: 'data-visualization', label: 'Data Visualization (Power BI/Tableau)' },
      { id: 'big-data', label: 'Big Data Engineering (Spark/Kafka)' },
      { id: 'bi-reporting', label: 'Business Intelligence & Reporting' },
      { id: 'data-engineering', label: 'Data Engineering & Pipelines' },
      { id: 'predictive-analytics', label: 'Predictive Analytics' },
    ],
  },
  {
    id: 'electrical-eng',
    label: 'Electrical Engineering',
    icon: 'Zap',
    color: 'from-yellow-500 to-orange-500',
    description: 'Power systems, embedded systems, control systems and PCB design.',
    subfields: [
      { id: 'power-systems', label: 'Power Systems & Distribution' },
      { id: 'embedded-systems', label: 'Embedded Systems (Arduino/STM32)' },
      { id: 'control-systems', label: 'Control Systems & Automation' },
      { id: 'pcb-design', label: 'PCB Design (Altium/KiCad)' },
      { id: 'signal-processing', label: 'Signal Processing' },
      { id: 'iot', label: 'Internet of Things (IoT)' },
      { id: 'renewable-energy', label: 'Renewable Energy Systems' },
      { id: 'plc-scada', label: 'PLC & SCADA Systems' },
    ],
  },
  {
    id: 'mechanical-eng',
    label: 'Mechanical Engineering',
    icon: 'Settings',
    color: 'from-slate-500 to-gray-600',
    description: 'CAD/CAM, manufacturing, thermal systems, robotics and product design.',
    subfields: [
      { id: 'cad-cam', label: 'CAD/CAM Design (SolidWorks/AutoCAD)' },
      { id: 'manufacturing', label: 'Manufacturing & Production' },
      { id: 'thermal-systems', label: 'Thermal & Fluid Systems' },
      { id: 'robotics-mech', label: 'Robotics & Mechanism Design' },
      { id: 'fea-cfd', label: 'FEA & CFD Simulation' },
      { id: 'product-design', label: 'Product Design & Prototyping' },
      { id: 'hvac', label: 'HVAC Systems' },
    ],
  },
  {
    id: 'civil-eng',
    label: 'Civil Engineering',
    icon: 'Building2',
    color: 'from-stone-500 to-amber-700',
    description: 'Structural design, construction management, geotechnical and transportation engineering.',
    subfields: [
      { id: 'structural-design', label: 'Structural Design & Analysis' },
      { id: 'construction-mgmt', label: 'Construction Management' },
      { id: 'geotechnical', label: 'Geotechnical Engineering' },
      { id: 'transportation', label: 'Transportation & Traffic Engineering' },
      { id: 'water-resources', label: 'Water Resources & Hydraulics' },
      { id: 'urban-planning', label: 'Urban Planning' },
      { id: 'surveying', label: 'Surveying & GIS' },
    ],
  },
  {
    id: 'architecture',
    label: 'Architecture & Design',
    icon: 'Layers',
    color: 'from-rose-500 to-pink-600',
    description: 'Architectural design, 3D visualization, interior design and urban design.',
    subfields: [
      { id: 'architectural-design', label: 'Architectural Design' },
      { id: '3d-visualization', label: '3D Visualization & Rendering' },
      { id: 'interior-design', label: 'Interior Design' },
      { id: 'bim', label: 'BIM (Revit/ArchiCAD)' },
      { id: 'urban-design', label: 'Urban Design & Master Planning' },
      { id: 'landscape', label: 'Landscape Architecture' },
    ],
  },
  {
    id: 'electronics',
    label: 'Electronics & Communication',
    icon: 'Cpu',
    color: 'from-teal-500 to-cyan-600',
    description: 'Circuit design, communication systems, RF engineering and semiconductor design.',
    subfields: [
      { id: 'circuit-design', label: 'Analog & Digital Circuit Design' },
      { id: 'communication-sys', label: 'Communication Systems' },
      { id: 'rf-engineering', label: 'RF & Microwave Engineering' },
      { id: 'fpga', label: 'FPGA & VHDL/Verilog' },
      { id: 'semiconductor', label: 'Semiconductor & VLSI Design' },
      { id: 'antenna-design', label: 'Antenna Design' },
    ],
  },
  {
    id: 'biomedical',
    label: 'Biomedical Engineering',
    icon: 'Activity',
    color: 'from-red-500 to-rose-600',
    description: 'Medical devices, bioinformatics, healthcare software and biosensor development.',
    subfields: [
      { id: 'medical-devices', label: 'Medical Devices & Instrumentation' },
      { id: 'bioinformatics', label: 'Bioinformatics & Genomics' },
      { id: 'healthcare-software', label: 'Healthcare Software & HIS' },
      { id: 'biosensors', label: 'Biosensors & Wearables' },
      { id: 'medical-imaging', label: 'Medical Imaging & AI Diagnostics' },
      { id: 'rehabilitation', label: 'Rehabilitation Engineering' },
    ],
  },
  {
    id: 'chemical-eng',
    label: 'Chemical Engineering',
    icon: 'FlaskConical',
    color: 'from-lime-500 to-green-600',
    description: 'Process engineering, polymer science, petrochemicals and reaction engineering.',
    subfields: [
      { id: 'process-engineering', label: 'Process Engineering & Design' },
      { id: 'polymer-science', label: 'Polymer Science & Materials' },
      { id: 'petrochemicals', label: 'Petrochemical & Refinery' },
      { id: 'reaction-engineering', label: 'Reaction Engineering' },
      { id: 'separation-processes', label: 'Separation Processes' },
      { id: 'food-processing', label: 'Food Processing & Technology' },
    ],
  },
  {
    id: 'textile',
    label: 'Textile Engineering',
    icon: 'Shirt',
    color: 'from-fuchsia-500 to-purple-600',
    description: 'Fabric development, apparel design, smart textiles and textile management.',
    subfields: [
      { id: 'fabric-dev', label: 'Fabric Development & Testing' },
      { id: 'apparel-design', label: 'Apparel Design & Merchandising' },
      { id: 'smart-textiles', label: 'Smart Textiles & E-Textiles' },
      { id: 'dyeing-finishing', label: 'Dyeing, Printing & Finishing' },
      { id: 'textile-mgmt', label: 'Textile Business Management' },
    ],
  },
  {
    id: 'agriculture',
    label: 'Agriculture & Food Technology',
    icon: 'Leaf',
    color: 'from-green-600 to-lime-500',
    description: 'Precision farming, agritech software, food science and agricultural engineering.',
    subfields: [
      { id: 'precision-farming', label: 'Precision Farming & Smart Agriculture' },
      { id: 'agritech-software', label: 'Agritech Software & Apps' },
      { id: 'food-science', label: 'Food Science & Quality Control' },
      { id: 'irrigation-systems', label: 'Irrigation Systems Design' },
      { id: 'crop-management', label: 'Crop Management & Soil Science' },
    ],
  },
  {
    id: 'finance-business',
    label: 'Finance & Business',
    icon: 'TrendingUp',
    color: 'from-emerald-500 to-teal-500',
    description: 'Financial modelling, fintech development, business analysis and accounting.',
    subfields: [
      { id: 'financial-modelling', label: 'Financial Modelling & Valuation' },
      { id: 'fintech', label: 'Fintech Development' },
      { id: 'business-analysis', label: 'Business Analysis & Strategy' },
      { id: 'accounting-automation', label: 'Accounting & ERP Automation' },
      { id: 'investment-research', label: 'Investment Research' },
      { id: 'e-commerce-business', label: 'E-Commerce Business Management' },
    ],
  },
  {
    id: 'marketing',
    label: 'Digital Marketing',
    icon: 'Megaphone',
    color: 'from-pink-500 to-rose-500',
    description: 'SEO, social media marketing, paid campaigns, branding and growth hacking.',
    subfields: [
      { id: 'seo-sem', label: 'SEO & SEM' },
      { id: 'social-media', label: 'Social Media Marketing' },
      { id: 'content-marketing', label: 'Content Marketing & Strategy' },
      { id: 'paid-ads', label: 'Paid Advertising (Google/Meta)' },
      { id: 'email-marketing', label: 'Email Marketing & Automation' },
      { id: 'branding', label: 'Brand Strategy & Identity' },
      { id: 'influencer', label: 'Influencer Marketing' },
    ],
  },
  {
    id: 'graphic-design',
    label: 'Graphic Design & Visual Arts',
    icon: 'Palette',
    color: 'from-orange-500 to-yellow-500',
    description: 'UI/UX design, logo design, motion graphics, illustration and print design.',
    subfields: [
      { id: 'ui-ux', label: 'UI/UX Design (Figma/Adobe XD)' },
      { id: 'logo-branding', label: 'Logo & Brand Identity' },
      { id: 'motion-graphics', label: 'Motion Graphics & Animation' },
      { id: 'illustration', label: 'Digital Illustration' },
      { id: 'print-design', label: 'Print & Publication Design' },
      { id: '3d-design', label: '3D Design & Modelling (Blender)' },
    ],
  },
  {
    id: 'video-production',
    label: 'Video & Media Production',
    icon: 'Video',
    color: 'from-red-500 to-orange-500',
    description: 'Videography, video editing, documentary production and post-production.',
    subfields: [
      { id: 'videography', label: 'Videography & Cinematography' },
      { id: 'video-editing', label: 'Video Editing (Premiere/DaVinci)' },
      { id: 'vfx-compositing', label: 'VFX & Compositing' },
      { id: 'animation-2d-3d', label: '2D/3D Animation' },
      { id: 'podcast-audio', label: 'Podcast & Audio Production' },
      { id: 'documentary', label: 'Documentary & Short Films' },
    ],
  },
  {
    id: 'content-writing',
    label: 'Content Writing & Copywriting',
    icon: 'PenTool',
    color: 'from-sky-500 to-blue-500',
    description: 'Technical writing, content strategy, copywriting, ghostwriting and translation.',
    subfields: [
      { id: 'technical-writing', label: 'Technical & Academic Writing' },
      { id: 'content-strategy', label: 'Content Strategy & Planning' },
      { id: 'copywriting', label: 'Copywriting & Ad Copy' },
      { id: 'ghostwriting', label: 'Ghostwriting & Blogging' },
      { id: 'translation', label: 'Translation & Localization' },
      { id: 'grant-writing', label: 'Grant & Proposal Writing' },
    ],
  },
  {
    id: 'drones-uav',
    label: 'Drones & UAV Technology',
    icon: 'Navigation',
    color: 'from-cyan-500 to-sky-500',
    description: 'UAV design, drone programming, aerial surveying and autonomous flight systems.',
    subfields: [
      { id: 'uav-design', label: 'UAV Frame & Hardware Design' },
      { id: 'drone-programming', label: 'Drone Programming & Autopilot' },
      { id: 'aerial-surveying', label: 'Aerial Surveying & Mapping (GIS)' },
      { id: 'agricultural-drones', label: 'Agricultural Drones' },
      { id: 'delivery-drones', label: 'Delivery & Logistics Drones' },
      { id: 'swarm-systems', label: 'Drone Swarm Systems' },
    ],
  },
  {
    id: 'environmental-eng',
    label: 'Environmental Engineering',
    icon: 'TreePine',
    color: 'from-green-500 to-teal-600',
    description: 'Waste management, water treatment, environmental impact assessment and sustainability.',
    subfields: [
      { id: 'water-treatment', label: 'Water & Wastewater Treatment' },
      { id: 'waste-management', label: 'Waste Management Systems' },
      { id: 'eia', label: 'Environmental Impact Assessment' },
      { id: 'air-quality', label: 'Air Quality Monitoring & Control' },
      { id: 'sustainability', label: 'Sustainability & Green Engineering' },
      { id: 'climate-modelling', label: 'Climate Change Modelling' },
    ],
  },
];

export const DOMAIN_MAP = Object.fromEntries(DOMAINS.map((d) => [d.id, d]));

export const DOMAIN_OPTIONS = DOMAINS.map((d) => ({
  value: d.id,
  label: d.label,
}));

export function getSubfields(domainId: string): Subfield[] {
  return DOMAIN_MAP[domainId]?.subfields ?? [];
}
