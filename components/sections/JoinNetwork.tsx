'use client';

import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  GraduationCap,
  Briefcase,
  Users,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Copy,
  Check,
  AlertCircle,
  Upload,
  FileText,
  X,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { DOMAINS, getSubfields } from '@/lib/domains';
import TagInput from '@/components/TagInput';

// ============================================================
// Step Schemas
// ============================================================

const step1Schema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please enter a valid email address'),
  whatsapp: z
    .string()
    .trim()
    .min(7, 'WhatsApp number is required (min 7 digits)')
    .max(20)
    .regex(/^[0-9+() -]+$/, 'Invalid phone number format'),
  city: z.string().trim().min(2, 'City is required').max(100),
  country: z.string().trim().min(2, 'Country is required').max(100),
});

const step2Schema = z.object({
  university: z.string().trim().max(200).optional(),
  degree: z.string().trim().max(200).optional(),
  department: z.string().trim().max(200).optional(),
  currentSemester: z.string().trim().max(20).optional(),
  graduationYear: z.string().trim().max(10).optional(),
});

const step3Schema = z.object({
  primaryDomain: z.string().min(1, 'Please select your primary domain'),
  additionalDomains: z.array(z.string()).default([]),
  subfields: z.array(z.string()).default([]),
  specialization: z.string().trim().max(500).optional(),
  technicalSkills: z.array(z.string()).default([]),
  softwareTools: z.array(z.string()).default([]),
  experienceLevel: z.enum(['Beginner', 'Intermediate', 'Experienced'] as const, {
    error: 'Please select your experience level',
  }),
  previousProjects: z.string().trim().max(2000).optional(),
  portfolioLink: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || /^https?:\/\/.+/i.test(val), {
      message: 'Must be a valid URL starting with http:// or https://',
    }),
});

const step4Schema = z.object({
  availability: z.enum(['Part-time', 'Full-time', 'Project-based'] as const, {
    error: 'Please select your availability',
  }),
  workArrangement: z.enum(['Remote', 'On-site', 'Hybrid'] as const, {
    error: 'Please select your preferred working arrangement',
  }),
  expectedCharges: z.string().trim().max(200).optional(),
  shortIntro: z.string().trim().max(500, 'Introduction cannot exceed 500 characters').optional(),
});

const step5Schema = z.object({
  consentGiven: z.literal(true, {
    error: 'You must give consent to complete registration',
  }),
  honeypot: z.string().max(0).optional(),
});

// Full form schema combining all steps
const fullFormSchema = step1Schema
  .merge(step2Schema)
  .merge(step3Schema)
  .merge(step4Schema)
  .merge(step5Schema);

type FormData = z.infer<typeof fullFormSchema>;

const STEPS = [
  { id: 1, label: 'Personal', icon: User },
  { id: 2, label: 'Education', icon: GraduationCap },
  { id: 3, label: 'Professional', icon: Briefcase },
  { id: 4, label: 'Collaboration', icon: Users },
  { id: 5, label: 'Attachments & Consent', icon: ShieldCheck },
];

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg'];

export default function JoinNetwork() {
  const [currentStep, setCurrentStep] = useState(1);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [portfolioFile, setPortfolioFile] = useState<File | null>(null);
  const [cvError, setCvError] = useState<string | null>(null);
  const [portfolioError, setPortfolioError] = useState<string | null>(null);

  const [formStartTime, setFormStartTime] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [registrationResult, setRegistrationResult] = useState<{
    id: string;
    editToken: string;
  } | null>(null);

  const [copiedToken, setCopiedToken] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    setFormStartTime(Date.now());
  }, []);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    setError,
    clearErrors,
    trigger,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(fullFormSchema) as any,
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      email: '',
      whatsapp: '',
      city: '',
      country: '',
      university: '',
      degree: '',
      department: '',
      currentSemester: '',
      graduationYear: '',
      primaryDomain: '',
      additionalDomains: [],
      subfields: [],
      specialization: '',
      technicalSkills: [],
      softwareTools: [],
      experienceLevel: 'Intermediate',
      previousProjects: '',
      portfolioLink: '',
      availability: 'Part-time',
      workArrangement: 'Remote',
      expectedCharges: '',
      shortIntro: '',
      consentGiven: false as unknown as true,
      honeypot: '',
    },
  });

  const selectedPrimaryDomain = watch('primaryDomain');
  const selectedAdditionalDomains = watch('additionalDomains') || [];
  const selectedSubfields = watch('subfields') || [];
  const shortIntroText = watch('shortIntro') || '';

  // Calculate available subfields from primary + additional domains
  const activeDomains = [selectedPrimaryDomain, ...selectedAdditionalDomains].filter(Boolean);
  const availableSubfields = Array.from(
    new Map(
      activeDomains
        .flatMap((domainId) => getSubfields(domainId))
        .map((subfield) => [subfield.id, subfield])
    ).values()
  );

  // File validation helper
  const validateUploadedFile = (file: File): string | null => {
    if (file.size > MAX_FILE_SIZE) {
      return `File exceeds 2 MB limit (${(file.size / (1024 * 1024)).toFixed(2)} MB)`;
    }
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return `Unsupported format (${ext}). Allowed: PDF, DOC, DOCX, PNG, JPG`;
    }
    return null;
  };

  const handleCvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setCvFile(null);
      setCvError(null);
      return;
    }
    const err = validateUploadedFile(file);
    if (err) {
      setCvError(err);
      setCvFile(null);
      e.target.value = '';
    } else {
      setCvError(null);
      setCvFile(file);
    }
  };

  const handlePortfolioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setPortfolioFile(null);
      setPortfolioError(null);
      return;
    }
    const err = validateUploadedFile(file);
    if (err) {
      setPortfolioError(err);
      setPortfolioFile(null);
      e.target.value = '';
    } else {
      setPortfolioError(null);
      setPortfolioFile(file);
    }
  };

  // Step validation before moving to next step
  const handleNextStep = async () => {
    setServerError(null);
    let isValid = false;

    if (currentStep === 1) {
      isValid = await trigger(['fullName', 'email', 'whatsapp', 'city', 'country']);
    } else if (currentStep === 2) {
      isValid = await trigger([
        'university',
        'degree',
        'department',
        'currentSemester',
        'graduationYear',
      ]);
    } else if (currentStep === 3) {
      isValid = await trigger([
        'primaryDomain',
        'additionalDomains',
        'subfields',
        'specialization',
        'technicalSkills',
        'softwareTools',
        'experienceLevel',
        'previousProjects',
        'portfolioLink',
      ]);
    } else if (currentStep === 4) {
      isValid = await trigger(['availability', 'workArrangement', 'expectedCharges', 'shortIntro']);
    }

    if (isValid) {
      setCurrentStep((prev) => Math.min(prev + 1, 5));
      const section = document.getElementById('join');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handlePrevStep = () => {
    setServerError(null);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  // Form submission
  const onSubmit = async (data: FormData) => {
    if (cvError || portfolioError) return;

    setIsSubmitting(true);
    setServerError(null);

    try {
      const formData = new FormData();
      formData.append('fullName', data.fullName);
      formData.append('email', data.email);
      formData.append('whatsapp', data.whatsapp);
      formData.append('city', data.city);
      formData.append('country', data.country);

      if (data.university) formData.append('university', data.university);
      if (data.degree) formData.append('degree', data.degree);
      if (data.department) formData.append('department', data.department);
      if (data.currentSemester) formData.append('currentSemester', data.currentSemester);
      if (data.graduationYear) formData.append('graduationYear', data.graduationYear);

      formData.append('primaryDomain', data.primaryDomain);
      data.additionalDomains.forEach((d) => formData.append('additionalDomains', d));
      data.subfields.forEach((s) => formData.append('subfields', s));

      if (data.specialization) formData.append('specialization', data.specialization);
      data.technicalSkills.forEach((t) => formData.append('technicalSkills', t));
      data.softwareTools.forEach((s) => formData.append('softwareTools', s));

      formData.append('experienceLevel', data.experienceLevel);
      if (data.previousProjects) formData.append('previousProjects', data.previousProjects);
      if (data.portfolioLink) formData.append('portfolioLink', data.portfolioLink);

      formData.append('availability', data.availability);
      formData.append('workArrangement', data.workArrangement);
      if (data.expectedCharges) formData.append('expectedCharges', data.expectedCharges);
      if (data.shortIntro) formData.append('shortIntro', data.shortIntro);

      formData.append('consentGiven', 'true');
      formData.append('honeypot', data.honeypot || '');
      formData.append('formStartTime', String(formStartTime || Date.now()));

      if (cvFile) formData.append('cv', cvFile);
      if (portfolioFile) formData.append('portfolioFile', portfolioFile);

      const res = await fetch('/api/workers', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || 'Registration failed. Please check your inputs.');
      }

      setRegistrationResult({
        id: json.id,
        editToken: json.editToken,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setServerError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = async (text: string, type: 'token' | 'id') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'token') {
        setCopiedToken(true);
        setTimeout(() => setCopiedToken(false), 3000);
      } else {
        setCopiedId(true);
        setTimeout(() => setCopiedId(false), 3000);
      }
    } catch {
      // fallback
    }
  };

  const resetFormAll = () => {
    reset();
    setCvFile(null);
    setPortfolioFile(null);
    setCvError(null);
    setPortfolioError(null);
    setRegistrationResult(null);
    setCurrentStep(1);
    setFormStartTime(Date.now());
  };

  return (
    <section id="join" className="py-20 px-4 sm:px-6 relative scroll-mt-16">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <span className="text-blue-electric text-xs font-semibold tracking-widest uppercase bg-blue-electric/10 border border-blue-electric/20 px-3.5 py-1.5 rounded-full inline-block mb-3">
            Join The Network
          </span>
          <h2 className="section-title text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
            Collaborate on <span className="glow-text">Real-World Projects</span>
          </h2>
          <p className="section-subtitle mx-auto mt-3 text-sm sm:text-base text-gray-300">
            Join hundreds of developers, engineers, designers, and specialists collaborating on
            multidisciplinary client projects and innovation ventures.
          </p>
        </div>

        {/* Success Screen */}
        {registrationResult ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 sm:p-10 border-blue-electric/40 text-center relative overflow-hidden"
          >
            <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(16,185,129,0.25)]">
              <CheckCircle2 className="w-10 h-10 text-emerald-400" />
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">
              Registration Successful!
            </h3>
            <p className="text-gray-300 max-w-lg mx-auto text-sm sm:text-base mb-8">
              Your profile has been created and submitted to our project matching system. Welcome to
              the HAZVAR Projects network.
            </p>

            {/* Credentials Card */}
            <div className="max-w-lg mx-auto bg-navy-900/90 border border-blue-electric/30 rounded-2xl p-5 sm:p-6 text-left mb-6 space-y-4 shadow-card">
              <div>
                <label className="text-xs uppercase tracking-wider text-gray-400 font-semibold block mb-1">
                  Your Worker ID
                </label>
                <div className="flex items-center justify-between bg-navy-800/80 px-3.5 py-2.5 rounded-xl border border-blue-electric/20">
                  <span className="font-mono text-xs sm:text-sm text-blue-glow select-all break-all">
                    {registrationResult.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(registrationResult.id, 'id')}
                    className="btn-ghost p-1.5 ml-2 shrink-0 flex items-center gap-1 text-xs"
                    title="Copy Worker ID"
                  >
                    {copiedId ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-blue-soft" />
                    )}
                    <span>{copiedId ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs uppercase tracking-wider text-amber-400 font-semibold">
                    Edit Token (Save Immediately)
                  </label>
                  <span className="text-[11px] text-amber-400/80">Shown once only</span>
                </div>
                <div className="flex items-center justify-between bg-navy-800/80 px-3.5 py-2.5 rounded-xl border border-amber-500/30">
                  <span className="font-mono text-sm sm:text-base text-amber-300 font-bold tracking-wider select-all break-all">
                    {registrationResult.editToken}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(registrationResult.editToken, 'token')}
                    className="btn-secondary px-3 py-1.5 ml-2 shrink-0 flex items-center gap-1.5 text-xs font-semibold"
                    title="Copy Edit Token"
                  >
                    {copiedToken ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span>{copiedToken ? 'Copied!' : 'Copy Token'}</span>
                  </button>
                </div>
                <div className="mt-2 text-xs text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-lg p-2.5 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                  <span>
                    Important: For your security, this token is hashed in our database. Store it safely.
                    You will need both your Worker ID and this token to update or delete your profile.
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-gray-300 mb-6">
              You can use this token to update or delete your information at any time.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={`/update?id=${encodeURIComponent(registrationResult.id)}&token=${encodeURIComponent(
                  registrationResult.editToken
                )}`}
                className="btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-2 text-sm"
              >
                <span>Go to Update Profile</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={resetFormAll}
                className="btn-secondary w-full sm:w-auto text-sm"
              >
                Register Another Member
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="glass-card p-5 sm:p-8 md:p-10 relative">
            {/* Progress Bar */}
            <div className="mb-10">
              <div className="relative flex items-center justify-between">
                {/* Connecting lines */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-navy-800 w-full z-0 rounded-full" />
                <div
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-gradient-blue z-0 rounded-full transition-all duration-500"
                  style={{
                    width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%`,
                  }}
                />

                {/* Step Circles */}
                {STEPS.map((step) => {
                  const isCompleted = step.id < currentStep;
                  const isActive = step.id === currentStep;

                  return (
                    <div
                      key={step.id}
                      className="relative z-10 flex flex-col items-center group cursor-default"
                    >
                      <div
                        className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold transition-all duration-300 ${
                          isCompleted
                            ? 'bg-gradient-blue text-white shadow-glow-sm'
                            : isActive
                            ? 'bg-navy-900 border-2 border-blue-glow text-blue-glow shadow-glow ring-4 ring-blue-electric/25'
                            : 'bg-navy-800 text-gray-400 border border-blue-electric/20'
                        }`}
                        aria-current={isActive ? 'step' : undefined}
                      >
                        {isCompleted ? (
                          <Check className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                        ) : (
                          <span>{step.id}</span>
                        )}
                      </div>
                      <span
                        className={`absolute top-12 text-[10px] sm:text-xs font-medium whitespace-nowrap transition-colors duration-200 hidden md:block ${
                          isActive
                            ? 'text-blue-glow font-semibold'
                            : isCompleted
                            ? 'text-gray-300'
                            : 'text-gray-400'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Mobile current step indicator */}
              <div className="mt-6 md:hidden text-center">
                <span className="text-xs text-blue-soft font-medium uppercase tracking-wider">
                  Step {currentStep} of 5: {STEPS[currentStep - 1].label}
                </span>
              </div>
            </div>

            {/* Server Error Alert */}
            {serverError && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-red-200">Registration Error</p>
                  <p>{serverError}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setServerError(null)}
                  className="text-red-400 hover:text-red-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit as any)} noValidate>
              {/* Honeypot & Start Time Fields */}
              <input
                type="text"
                {...register('honeypot')}
                tabIndex={-1}
                autoComplete="off"
                style={{ position: 'absolute', left: '-9999px', opacity: 0, height: 0, width: 0 }}
              />

              <AnimatePresence mode="wait">
                {/* STEP 1: Personal Info */}
                {currentStep === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-5"
                  >
                    <div className="border-b border-blue-electric/15 pb-3">
                      <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                        <User className="w-5 h-5 text-blue-glow" />
                        Step 1: Personal Information
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-400 mt-1">
                        Please provide your direct contact details so our team can coordinate with
                        you.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Full Name */}
                      <div className="sm:col-span-2">
                        <label htmlFor="fullName" className="label-text">
                          Full Name <span className="text-blue-electric">*</span>
                        </label>
                        <input
                          id="fullName"
                          type="text"
                          placeholder="e.g. Haseeb Ur Rehman"
                          {...register('fullName')}
                          className={`input-field ${errors.fullName ? 'border-red-500' : ''}`}
                        />
                        {errors.fullName && (
                          <p className="text-xs text-red-400 mt-1">{errors.fullName.message}</p>
                        )}
                      </div>

                      {/* Email */}
                      <div>
                        <label htmlFor="email" className="label-text">
                          Email Address <span className="text-blue-electric">*</span>
                        </label>
                        <input
                          id="email"
                          type="email"
                          placeholder="e.g. name@example.com"
                          {...register('email')}
                          className={`input-field ${errors.email ? 'border-red-500' : ''}`}
                        />
                        {errors.email && (
                          <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>
                        )}
                      </div>

                      {/* WhatsApp */}
                      <div>
                        <label htmlFor="whatsapp" className="label-text">
                          WhatsApp Number <span className="text-blue-electric">*</span>
                        </label>
                        <input
                          id="whatsapp"
                          type="tel"
                          placeholder="e.g. +923001234567"
                          {...register('whatsapp')}
                          className={`input-field ${errors.whatsapp ? 'border-red-500' : ''}`}
                        />
                        {errors.whatsapp && (
                          <p className="text-xs text-red-400 mt-1">{errors.whatsapp.message}</p>
                        )}
                        <span className="text-[11px] text-gray-400 block mt-1">
                          Include country code (e.g. +92...)
                        </span>
                      </div>

                      {/* City */}
                      <div>
                        <label htmlFor="city" className="label-text">
                          City <span className="text-blue-electric">*</span>
                        </label>
                        <input
                          id="city"
                          type="text"
                          placeholder="e.g. Lahore, Islamabad, Karachi"
                          {...register('city')}
                          className={`input-field ${errors.city ? 'border-red-500' : ''}`}
                        />
                        {errors.city && (
                          <p className="text-xs text-red-400 mt-1">{errors.city.message}</p>
                        )}
                      </div>

                      {/* Country */}
                      <div>
                        <label htmlFor="country" className="label-text">
                          Country <span className="text-blue-electric">*</span>
                        </label>
                        <input
                          id="country"
                          type="text"
                          placeholder="e.g. Pakistan"
                          {...register('country')}
                          className={`input-field ${errors.country ? 'border-red-500' : ''}`}
                        />
                        {errors.country && (
                          <p className="text-xs text-red-400 mt-1">{errors.country.message}</p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STEP 2: Education */}
                {currentStep === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-5"
                  >
                    <div className="border-b border-blue-electric/15 pb-3">
                      <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                        <GraduationCap className="w-5 h-5 text-blue-glow" />
                        Step 2: Educational Background
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-400 mt-1">
                        Optional — Helps us understand your academic foundation and match relevant
                        research/FYP projects.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* University */}
                      <div className="sm:col-span-2">
                        <label htmlFor="university" className="label-text">
                          University / Institute
                        </label>
                        <input
                          id="university"
                          type="text"
                          placeholder="e.g. NUST, FAST-NUCES, UET, GIKI, COMSATS"
                          {...register('university')}
                          className="input-field"
                        />
                      </div>

                      {/* Degree */}
                      <div>
                        <label htmlFor="degree" className="label-text">
                          Degree / Program
                        </label>
                        <input
                          id="degree"
                          type="text"
                          placeholder="e.g. BS Computer Science, BE Electrical"
                          {...register('degree')}
                          className="input-field"
                        />
                      </div>

                      {/* Department */}
                      <div>
                        <label htmlFor="department" className="label-text">
                          Department
                        </label>
                        <input
                          id="department"
                          type="text"
                          placeholder="e.g. Department of Computer Science"
                          {...register('department')}
                          className="input-field"
                        />
                      </div>

                      {/* Current Semester */}
                      <div>
                        <label htmlFor="currentSemester" className="label-text">
                          Current Semester
                        </label>
                        <input
                          id="currentSemester"
                          type="text"
                          placeholder="e.g. 7th Semester / Graduated"
                          {...register('currentSemester')}
                          className="input-field"
                        />
                      </div>

                      {/* Graduation Year */}
                      <div>
                        <label htmlFor="graduationYear" className="label-text">
                          Graduation Year
                        </label>
                        <input
                          id="graduationYear"
                          type="text"
                          placeholder="e.g. 2024, 2025"
                          {...register('graduationYear')}
                          className="input-field"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STEP 3: Professional */}
                {currentStep === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    <div className="border-b border-blue-electric/15 pb-3">
                      <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                        <Briefcase className="w-5 h-5 text-blue-glow" />
                        Step 3: Professional Domains & Skills
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-400 mt-1">
                        Select your technical domains and specify your tools so we can connect you
                        with suitable tasks.
                      </p>
                    </div>

                    {/* Primary Domain */}
                    <div>
                      <label htmlFor="primaryDomain" className="label-text">
                        Primary Domain <span className="text-blue-electric">*</span>
                      </label>
                      <select
                        id="primaryDomain"
                        {...register('primaryDomain')}
                        className={`select-field bg-navy-800 text-white ${
                          errors.primaryDomain ? 'border-red-500' : ''
                        }`}
                        onChange={(e) => {
                          const val = e.target.value;
                          setValue('primaryDomain', val, { shouldValidate: true });
                          // Remove primary domain from additional domains if present
                          const filtered = selectedAdditionalDomains.filter((d) => d !== val);
                          setValue('additionalDomains', filtered);
                        }}
                      >
                        <option value="" className="bg-navy-900 text-gray-400">
                          -- Select your core engineering / technical domain --
                        </option>
                        {DOMAINS.map((domain) => (
                          <option
                            key={domain.id}
                            value={domain.id}
                            className="bg-navy-900 text-white"
                          >
                            {domain.label}
                          </option>
                        ))}
                      </select>
                      {errors.primaryDomain && (
                        <p className="text-xs text-red-400 mt-1">{errors.primaryDomain.message}</p>
                      )}
                    </div>

                    {/* Additional Domains */}
                    {selectedPrimaryDomain && (
                      <div className="bg-navy-800/40 border border-blue-electric/15 rounded-xl p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium text-gray-200">
                            Additional Domains (Optional)
                          </label>
                          <span className="text-xs text-blue-soft">
                            {selectedAdditionalDomains.length} selected
                          </span>
                        </div>
                        <p className="text-xs text-gray-400">
                          Select any secondary fields where you have practical competence.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-1 pr-2">
                          {DOMAINS.filter((d) => d.id !== selectedPrimaryDomain).map((domain) => {
                            const isChecked = selectedAdditionalDomains.includes(domain.id);
                            return (
                              <label
                                key={domain.id}
                                className={`flex items-center gap-2 p-2 rounded-lg text-xs cursor-pointer border transition-all ${
                                  isChecked
                                    ? 'bg-blue-electric/15 border-blue-electric text-white font-medium'
                                    : 'bg-navy-800/60 border-blue-electric/10 text-gray-300 hover:border-blue-electric/40'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setValue('additionalDomains', [
                                        ...selectedAdditionalDomains,
                                        domain.id,
                                      ]);
                                    } else {
                                      setValue(
                                        'additionalDomains',
                                        selectedAdditionalDomains.filter((id) => id !== domain.id)
                                      );
                                    }
                                  }}
                                  className="rounded border-blue-electric/30 bg-navy-900 text-blue-electric focus:ring-0 focus:ring-offset-0"
                                />
                                <span className="truncate">{domain.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Subfields (Dynamically based on selected domains) */}
                    {activeDomains.length > 0 && availableSubfields.length > 0 && (
                      <div className="bg-navy-800/40 border border-blue-electric/15 rounded-xl p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium text-gray-200">
                            Subfields & Specializations
                          </label>
                          <span className="text-xs text-blue-soft">
                            {selectedSubfields.length} selected
                          </span>
                        </div>
                        <p className="text-xs text-gray-400">
                          Select the specific niches matching your experience across your selected
                          domains.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1 pr-2">
                          {availableSubfields.map((subfield) => {
                            const isChecked = selectedSubfields.includes(subfield.id);
                            return (
                              <label
                                key={subfield.id}
                                className={`flex items-center gap-2 p-2 rounded-lg text-xs cursor-pointer border transition-all ${
                                  isChecked
                                    ? 'bg-blue-electric/20 border-blue-electric text-white font-medium'
                                    : 'bg-navy-800/60 border-blue-electric/10 text-gray-300 hover:border-blue-electric/40'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setValue('subfields', [...selectedSubfields, subfield.id]);
                                    } else {
                                      setValue(
                                        'subfields',
                                        selectedSubfields.filter((id) => id !== subfield.id)
                                      );
                                    }
                                  }}
                                  className="rounded border-blue-electric/30 bg-navy-900 text-blue-electric focus:ring-0 focus:ring-offset-0"
                                />
                                <span>{subfield.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Area of Specialization */}
                    <div>
                      <label htmlFor="specialization" className="label-text">
                        Area of Specialization
                      </label>
                      <input
                        id="specialization"
                        type="text"
                        placeholder="e.g. Next.js Full Stack, Deep Learning Transformers, Embedded IoT"
                        {...register('specialization')}
                        className="input-field"
                      />
                    </div>

                    {/* Technical Skills (TagInput) */}
                    <div>
                      <label className="label-text">
                        Technical Skills{' '}
                        <span className="text-xs text-gray-400 font-normal">
                          (Type skill and press Enter or comma)
                        </span>
                      </label>
                      <Controller
                        name="technicalSkills"
                        control={control}
                        render={({ field }) => (
                          <TagInput
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="e.g. Python, React, PyTorch, PCB Design..."
                          />
                        )}
                      />
                    </div>

                    {/* Software & Tools (TagInput) */}
                    <div>
                      <label className="label-text">
                        Software & Tools{' '}
                        <span className="text-xs text-gray-400 font-normal">
                          (Type tool and press Enter or comma)
                        </span>
                      </label>
                      <Controller
                        name="softwareTools"
                        control={control}
                        render={({ field }) => (
                          <TagInput
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="e.g. VS Code, SolidWorks, Figma, Docker, MATLAB..."
                          />
                        )}
                      />
                    </div>

                    {/* Experience Level */}
                    <div>
                      <label className="label-text">
                        Experience Level <span className="text-blue-electric">*</span>
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {(['Beginner', 'Intermediate', 'Experienced'] as const).map((level) => (
                          <label
                            key={level}
                            className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                              watch('experienceLevel') === level
                                ? 'bg-blue-electric/15 border-blue-electric text-white shadow-glow-sm'
                                : 'bg-navy-800/60 border-blue-electric/15 text-gray-300 hover:border-blue-electric/40'
                            }`}
                          >
                            <input
                              type="radio"
                              value={level}
                              {...register('experienceLevel')}
                              className="text-blue-electric focus:ring-0 focus:ring-offset-0 bg-navy-900 border-blue-electric/30"
                            />
                            <div>
                              <p className="font-semibold text-sm">{level}</p>
                              <p className="text-[11px] text-gray-400">
                                {level === 'Beginner' && '0–1 years / Fresh student'}
                                {level === 'Intermediate' && '1–3 years practical experience'}
                                {level === 'Experienced' && '3+ years / Advanced specialist'}
                              </p>
                            </div>
                          </label>
                        ))}
                      </div>
                      {errors.experienceLevel && (
                        <p className="text-xs text-red-400 mt-1">
                          {errors.experienceLevel.message}
                        </p>
                      )}
                    </div>

                    {/* Previous Projects */}
                    <div>
                      <label htmlFor="previousProjects" className="label-text">
                        Previous Projects (Optional)
                      </label>
                      <textarea
                        id="previousProjects"
                        rows={3}
                        placeholder="Briefly describe 1-3 prominent projects you have executed or contributed to..."
                        {...register('previousProjects')}
                        className="textarea-field text-sm"
                      />
                    </div>

                    {/* Portfolio Link */}
                    <div>
                      <label htmlFor="portfolioLink" className="label-text">
                        Portfolio / GitHub / LinkedIn Link
                      </label>
                      <input
                        id="portfolioLink"
                        type="url"
                        placeholder="https://github.com/username or https://behance.net/..."
                        {...register('portfolioLink')}
                        className={`input-field ${errors.portfolioLink ? 'border-red-500' : ''}`}
                      />
                      {errors.portfolioLink && (
                        <p className="text-xs text-red-400 mt-1">
                          {errors.portfolioLink.message}
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* STEP 4: Collaboration */}
                {currentStep === 4 && (
                  <motion.div
                    key="step-4"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    <div className="border-b border-blue-electric/15 pb-3">
                      <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-glow" />
                        Step 4: Collaboration & Preferences
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-400 mt-1">
                        Define your working capacity, engagement model, and expectations.
                      </p>
                    </div>

                    {/* Availability */}
                    <div>
                      <label className="label-text">
                        Availability <span className="text-blue-electric">*</span>
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {(['Part-time', 'Full-time', 'Project-based'] as const).map((avail) => (
                          <label
                            key={avail}
                            className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                              watch('availability') === avail
                                ? 'bg-blue-electric/15 border-blue-electric text-white shadow-glow-sm'
                                : 'bg-navy-800/60 border-blue-electric/15 text-gray-300 hover:border-blue-electric/40'
                            }`}
                          >
                            <input
                              type="radio"
                              value={avail}
                              {...register('availability')}
                              className="text-blue-electric focus:ring-0 focus:ring-offset-0 bg-navy-900 border-blue-electric/30"
                            />
                            <div>
                              <p className="font-semibold text-sm">{avail}</p>
                              <p className="text-[11px] text-gray-400">
                                {avail === 'Part-time' && '10–20 hrs / week'}
                                {avail === 'Full-time' && '35–40 hrs / week'}
                                {avail === 'Project-based' && 'Flexible milestone sprints'}
                              </p>
                            </div>
                          </label>
                        ))}
                      </div>
                      {errors.availability && (
                        <p className="text-xs text-red-400 mt-1">{errors.availability.message}</p>
                      )}
                    </div>

                    {/* Preferred Working Arrangement */}
                    <div>
                      <label className="label-text">
                        Preferred Working Arrangement <span className="text-blue-electric">*</span>
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {(['Remote', 'On-site', 'Hybrid'] as const).map((arr) => (
                          <label
                            key={arr}
                            className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                              watch('workArrangement') === arr
                                ? 'bg-blue-electric/15 border-blue-electric text-white shadow-glow-sm'
                                : 'bg-navy-800/60 border-blue-electric/15 text-gray-300 hover:border-blue-electric/40'
                            }`}
                          >
                            <input
                              type="radio"
                              value={arr}
                              {...register('workArrangement')}
                              className="text-blue-electric focus:ring-0 focus:ring-offset-0 bg-navy-900 border-blue-electric/30"
                            />
                            <div>
                              <p className="font-semibold text-sm">{arr}</p>
                              <p className="text-[11px] text-gray-400">
                                {arr === 'Remote' && 'Work from anywhere'}
                                {arr === 'On-site' && 'Physical lab / office presence'}
                                {arr === 'Hybrid' && 'Mix of remote and physical'}
                              </p>
                            </div>
                          </label>
                        ))}
                      </div>
                      {errors.workArrangement && (
                        <p className="text-xs text-red-400 mt-1">
                          {errors.workArrangement.message}
                        </p>
                      )}
                    </div>

                    {/* Expected Project Charges */}
                    <div>
                      <label htmlFor="expectedCharges" className="label-text">
                        Expected Project Charges (Optional)
                      </label>
                      <input
                        id="expectedCharges"
                        type="text"
                        placeholder="e.g. $25/hour, PKR 50,000/month, or Negotiable"
                        {...register('expectedCharges')}
                        className="input-field"
                      />
                      <span className="text-[11px] text-gray-400 block mt-1">
                        Give an estimated baseline or leave blank for negotiable rates per project.
                      </span>
                    </div>

                    {/* Short Introduction */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label htmlFor="shortIntro" className="label-text mb-0">
                          Short Introduction
                        </label>
                        <span
                          className={`text-xs ${
                            shortIntroText.length > 500 ? 'text-red-400 font-bold' : 'text-gray-400'
                          }`}
                        >
                          {shortIntroText.length} / 500
                        </span>
                      </div>
                      <textarea
                        id="shortIntro"
                        rows={4}
                        maxLength={550}
                        placeholder="Share a brief overview of your background, passions, and what drives you as a collaborator..."
                        {...register('shortIntro')}
                        className={`textarea-field text-sm ${
                          errors.shortIntro ? 'border-red-500' : ''
                        }`}
                      />
                      {errors.shortIntro && (
                        <p className="text-xs text-red-400 mt-1">{errors.shortIntro.message}</p>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* STEP 5: Attachments & Consent */}
                {currentStep === 5 && (
                  <motion.div
                    key="step-5"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    <div className="border-b border-blue-electric/15 pb-3">
                      <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-blue-glow" />
                        Step 5: Attachments & Final Consent
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-400 mt-1">
                        Optionally upload your CV / portfolio files and confirm your consent to
                        register.
                      </p>
                    </div>

                    {/* File Uploads Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* CV Upload */}
                      <div className="bg-navy-800/40 border border-blue-electric/15 rounded-xl p-4">
                        <label className="block text-sm font-semibold text-gray-200 mb-1">
                          Curriculum Vitae (CV)
                        </label>
                        <p className="text-xs text-gray-400 mb-3">
                          Accepts PDF, DOC, DOCX, PNG, JPG (Max 2MB)
                        </p>

                        {cvFile ? (
                          <div className="flex items-center justify-between bg-navy-800 px-3.5 py-2.5 rounded-lg border border-blue-electric/30">
                            <div className="flex items-center gap-2 overflow-hidden">
                              <FileText className="w-4 h-4 text-blue-electric shrink-0" />
                              <span className="text-xs text-white truncate">{cvFile.name}</span>
                              <span className="text-[10px] text-gray-400 shrink-0">
                                ({(cvFile.size / 1024).toFixed(0)} KB)
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setCvFile(null)}
                              className="text-gray-400 hover:text-red-400 p-1"
                              title="Remove file"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-blue-electric/25 hover:border-blue-electric/60 rounded-xl cursor-pointer bg-navy-900/40 hover:bg-navy-800/60 transition-all text-center">
                            <Upload className="w-6 h-6 text-blue-soft mb-1.5" />
                            <span className="text-xs font-medium text-blue-glow">
                              Click to select CV
                            </span>
                            <span className="text-[10px] text-gray-400 mt-0.5">
                              Drag and drop or browse
                            </span>
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                              onChange={handleCvChange}
                              className="hidden"
                            />
                          </label>
                        )}
                        {cvError && <p className="text-xs text-red-400 mt-2">{cvError}</p>}
                      </div>

                      {/* Portfolio File Upload */}
                      <div className="bg-navy-800/40 border border-blue-electric/15 rounded-xl p-4">
                        <label className="block text-sm font-semibold text-gray-200 mb-1">
                          Portfolio Document / Sample Work
                        </label>
                        <p className="text-xs text-gray-400 mb-3">
                          Accepts PDF, DOC, DOCX, PNG, JPG (Max 2MB)
                        </p>

                        {portfolioFile ? (
                          <div className="flex items-center justify-between bg-navy-800 px-3.5 py-2.5 rounded-lg border border-blue-electric/30">
                            <div className="flex items-center gap-2 overflow-hidden">
                              <FileText className="w-4 h-4 text-blue-electric shrink-0" />
                              <span className="text-xs text-white truncate">
                                {portfolioFile.name}
                              </span>
                              <span className="text-[10px] text-gray-400 shrink-0">
                                ({(portfolioFile.size / 1024).toFixed(0)} KB)
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setPortfolioFile(null)}
                              className="text-gray-400 hover:text-red-400 p-1"
                              title="Remove file"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-blue-electric/25 hover:border-blue-electric/60 rounded-xl cursor-pointer bg-navy-900/40 hover:bg-navy-800/60 transition-all text-center">
                            <Upload className="w-6 h-6 text-blue-soft mb-1.5" />
                            <span className="text-xs font-medium text-blue-glow">
                              Click to select Portfolio
                            </span>
                            <span className="text-[10px] text-gray-400 mt-0.5">
                              Optional sample / presentation
                            </span>
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                              onChange={handlePortfolioFileChange}
                              className="hidden"
                            />
                          </label>
                        )}
                        {portfolioError && (
                          <p className="text-xs text-red-400 mt-2">{portfolioError}</p>
                        )}
                      </div>
                    </div>

                    {/* Consent Checkbox */}
                    <div className="bg-navy-900/80 border border-blue-electric/20 rounded-xl p-4 sm:p-5">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          {...register('consentGiven')}
                          className="mt-1 h-4 w-4 rounded border-blue-electric/30 bg-navy-800 text-blue-electric focus:ring-blue-electric/40 focus:ring-offset-navy-900"
                        />
                        <span className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                          I consent to{' '}
                          <strong className="text-white">HAZVAR Projects</strong> storing and
                          processing my submitted information for project matching, evaluation, and
                          collaboration purposes in accordance with confidentiality practices.
                          <span className="text-blue-electric ml-1">*</span>
                        </span>
                      </label>
                      {errors.consentGiven && (
                        <p className="text-xs text-red-400 mt-2 ml-7">
                          {errors.consentGiven.message}
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Form Navigation Controls */}
              <div className="flex items-center justify-between pt-8 mt-8 border-t border-blue-electric/15">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    disabled={isSubmitting}
                    className="btn-secondary px-5 py-2.5 text-sm flex items-center gap-2"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                ) : (
                  <div />
                )}

                {currentStep < 5 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="btn-primary px-6 py-2.5 text-sm flex items-center gap-2"
                  >
                    <span>Next Step</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting || !!cvError || !!portfolioError}
                    className="btn-primary px-8 py-3 text-sm flex items-center gap-2.5 disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Registering...</span>
                      </>
                    ) : (
                      <>
                        <span>Register Now</span>
                        <CheckCircle2 className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
