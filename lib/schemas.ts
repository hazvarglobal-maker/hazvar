import { z } from 'zod';

// ============================================================
// Shared base fields
// ============================================================

const BaseRecord = z.object({
  id: z.string().uuid(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  deletedAt: z.string().datetime().optional(),
});

// ============================================================
// Worker / Network Member
// ============================================================

export const WorkerStatusEnum = z.enum([
  'New',
  'Under Review',
  'Shortlisted',
  'Approved',
  'Active',
  'On Hold',
  'Rejected',
]);

export const ExperienceLevelEnum = z.enum(['Beginner', 'Intermediate', 'Experienced']);
export const AvailabilityEnum = z.enum(['Part-time', 'Full-time', 'Project-based']);
export const WorkArrangementEnum = z.enum(['Remote', 'On-site', 'Hybrid']);

export const WorkerSchema = BaseRecord.extend({
  // Personal
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  whatsapp: z.string().min(7).max(20),
  city: z.string().min(2).max(100),
  country: z.string().min(2).max(100),

  // Education
  university: z.string().max(200).optional(),
  degree: z.string().max(200).optional(),
  department: z.string().max(200).optional(),
  currentSemester: z.string().max(20).optional(),
  graduationYear: z.string().max(10).optional(),

  // Professional
  primaryDomain: z.string(),
  additionalDomains: z.array(z.string()).default([]),
  subfields: z.array(z.string()).default([]),
  specialization: z.string().max(500).optional(),
  technicalSkills: z.array(z.string()).default([]),
  softwareTools: z.array(z.string()).default([]),
  experienceLevel: ExperienceLevelEnum,
  previousProjects: z.string().max(2000).optional(),
  portfolioLink: z.string().url().optional().or(z.literal('')),

  // Collaboration
  availability: AvailabilityEnum,
  workArrangement: WorkArrangementEnum,
  expectedCharges: z.string().max(200).optional(),
  shortIntro: z.string().max(1000).optional(),

  // Files
  cvPath: z.string().optional(),
  portfolioFilePath: z.string().optional(),

  // Consent
  consentGiven: z.boolean(),
  consentTimestamp: z.string().datetime(),

  // Admin fields
  status: WorkerStatusEnum.default('New'),
  rating: z.number().min(1).max(5).optional(),
  tags: z.array(z.string()).default([]),
  adminNotes: z.array(z.object({
    id: z.string(),
    note: z.string(),
    timestamp: z.string().datetime(),
  })).default([]),
  assignedProjects: z.array(z.string()).default([]),
  communicationLog: z.array(z.object({
    id: z.string(),
    type: z.enum(['whatsapp', 'email', 'call', 'note']),
    message: z.string(),
    timestamp: z.string().datetime(),
  })).default([]),
  changeHistory: z.array(z.object({
    field: z.string(),
    oldValue: z.unknown(),
    newValue: z.unknown(),
    changedAt: z.string().datetime(),
    changedBy: z.string().default('admin'),
  })).default([]),

  // Edit token (hashed, stored; plain token shown to user only once)
  editTokenHash: z.string().optional(),
});

export type Worker = z.infer<typeof WorkerSchema>;
export type WorkerStatus = z.infer<typeof WorkerStatusEnum>;

// Public worker registration (input from form — no admin fields)
export const WorkerRegistrationSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(100),
  email: z.string().email('Invalid email address'),
  whatsapp: z.string().min(7, 'WhatsApp number is required').max(20),
  city: z.string().min(2, 'City is required').max(100),
  country: z.string().min(2, 'Country is required').max(100),

  university: z.string().max(200).optional(),
  degree: z.string().max(200).optional(),
  department: z.string().max(200).optional(),
  currentSemester: z.string().max(20).optional(),
  graduationYear: z.string().max(10).optional(),

  primaryDomain: z.string().min(1, 'Please select a primary domain'),
  additionalDomains: z.array(z.string()).default([]),
  subfields: z.array(z.string()).default([]),
  specialization: z.string().max(500).optional(),
  technicalSkills: z.array(z.string()).default([]),
  softwareTools: z.array(z.string()).default([]),
  experienceLevel: ExperienceLevelEnum,
  previousProjects: z.string().max(2000).optional(),
  portfolioLink: z.string().url('Must be a valid URL').optional().or(z.literal('')),

  availability: AvailabilityEnum,
  workArrangement: WorkArrangementEnum,
  expectedCharges: z.string().max(200).optional(),
  shortIntro: z.string().max(1000).optional(),

  consentGiven: z.literal(true, { error: 'You must agree to the consent terms' }),

  // Anti-spam
  honeypot: z.string().max(0).optional(),
  formStartTime: z.number().optional(),
});

export type WorkerRegistrationInput = z.infer<typeof WorkerRegistrationSchema>;

// ============================================================
// Lead / Client Project Submission
// ============================================================

export const LeadStatusEnum = z.enum([
  'New',
  'Contacted',
  'Quoted',
  'In Progress',
  'Delivered',
  'Closed',
]);

export const PriorityEnum = z.enum(['Low', 'Medium', 'High']);

export const LeadSchema = BaseRecord.extend({
  referenceId: z.string(),
  name: z.string().min(2).max(100),
  organization: z.string().max(200).optional(),
  email: z.string().email(),
  whatsapp: z.string().min(7).max(20),
  countryCity: z.string().max(200).optional(),
  projectTitle: z.string().min(3).max(200),
  domains: z.array(z.string()).min(1),
  projectDescription: z.string().min(20).max(5000),
  budget: z.string().max(200).optional(),
  deadline: z.string().optional(),
  priority: PriorityEnum.default('Medium'),
  attachments: z.array(z.string()).default([]),
  consentGiven: z.boolean(),
  consentTimestamp: z.string().datetime(),

  // Admin fields
  status: LeadStatusEnum.default('New'),
  adminNotes: z.array(z.object({
    id: z.string(),
    note: z.string(),
    timestamp: z.string().datetime(),
  })).default([]),
  statusHistory: z.array(z.object({
    status: z.string(),
    timestamp: z.string().datetime(),
    changedBy: z.string(),
  })).default([]),
  assignedWorkers: z.array(z.string()).default([]),
  convertedToProjectId: z.string().optional(),
});

export type Lead = z.infer<typeof LeadSchema>;
export type LeadStatus = z.infer<typeof LeadStatusEnum>;

export const LeadSubmissionSchema = z.object({
  name: z.string().min(2, 'Name is required').max(100),
  organization: z.string().max(200).optional(),
  email: z.string().email('Invalid email address'),
  whatsapp: z.string().min(7, 'WhatsApp number is required').max(20),
  countryCity: z.string().max(200).optional(),
  projectTitle: z.string().min(3, 'Project title is required').max(200),
  domains: z.array(z.string()).min(1, 'Select at least one domain'),
  projectDescription: z.string().min(20, 'Please describe your project (min 20 characters)').max(5000),
  budget: z.string().max(200).optional(),
  deadline: z.string().optional(),
  priority: PriorityEnum.default('Medium'),
  consentGiven: z.literal(true, { error: 'You must agree to the consent terms' }),
  honeypot: z.string().max(0).optional(),
  formStartTime: z.number().optional(),
});

export type LeadSubmissionInput = z.infer<typeof LeadSubmissionSchema>;

// ============================================================
// Project
// ============================================================

export const ProjectStatusEnum = z.enum([
  'Planning',
  'In Progress',
  'Review',
  'Completed',
  'On Hold',
  'Cancelled',
]);

export const ProjectSchema = BaseRecord.extend({
  title: z.string().min(3).max(200),
  description: z.string().max(5000).optional(),
  domains: z.array(z.string()).default([]),
  status: ProjectStatusEnum.default('Planning'),
  leadId: z.string().optional(),
  assignedWorkers: z.array(z.string()).default([]),
  deadline: z.string().optional(),
  budget: z.string().optional(),
  notes: z.string().max(5000).optional(),
  statusHistory: z.array(z.object({
    status: z.string(),
    timestamp: z.string().datetime(),
    changedBy: z.string(),
  })).default([]),
});

export type Project = z.infer<typeof ProjectSchema>;
export type ProjectStatus = z.infer<typeof ProjectStatusEnum>;

// ============================================================
// Activity Log
// ============================================================

export const ActivityLogSchema = z.object({
  id: z.string().uuid(),
  timestamp: z.string().datetime(),
  type: z.enum([
    'worker_registered',
    'worker_updated',
    'worker_deleted',
    'lead_submitted',
    'lead_updated',
    'project_created',
    'project_updated',
    'admin_login',
    'admin_action',
  ]),
  actorId: z.string().optional(),
  actorName: z.string().optional(),
  targetId: z.string().optional(),
  targetType: z.enum(['worker', 'lead', 'project', 'system']).optional(),
  description: z.string(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type ActivityLogEntry = z.infer<typeof ActivityLogSchema>;
