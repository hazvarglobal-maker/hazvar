'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  GraduationCap,
  Briefcase,
  Users,
  KeyRound,
  ArrowLeft,
  Save,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import Logo from '@/components/Logo';
import TagInput from '@/components/TagInput';
import { DOMAINS, getSubfields } from '@/lib/domains';
import type { Worker } from '@/lib/schemas';

// Update schema covering Steps 1 to 4
const updateSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  city: z.string().trim().min(2, 'City is required').max(100),
  country: z.string().trim().min(2, 'Country is required').max(100),

  university: z.string().trim().max(200).optional(),
  degree: z.string().trim().max(200).optional(),
  department: z.string().trim().max(200).optional(),
  currentSemester: z.string().trim().max(20).optional(),
  graduationYear: z.string().trim().max(10).optional(),

  primaryDomain: z.string().min(1, 'Primary domain is required'),
  additionalDomains: z.array(z.string()).default([]),
  subfields: z.array(z.string()).default([]),
  specialization: z.string().trim().max(500).optional(),
  technicalSkills: z.array(z.string()).default([]),
  softwareTools: z.array(z.string()).default([]),
  experienceLevel: z.enum(['Beginner', 'Intermediate', 'Experienced'] as const),
  previousProjects: z.string().trim().max(2000).optional(),
  portfolioLink: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || /^https?:\/\/.+/i.test(val), {
      message: 'Must be a valid URL starting with http:// or https://',
    }),

  availability: z.enum(['Part-time', 'Full-time', 'Project-based'] as const),
  workArrangement: z.enum(['Remote', 'On-site', 'Hybrid'] as const),
  expectedCharges: z.string().trim().max(200).optional(),
  shortIntro: z.string().trim().max(500, 'Introduction cannot exceed 500 characters').optional(),
});

type UpdateFormData = z.infer<typeof updateSchema>;

function UpdateProfileContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const urlId = searchParams.get('id') || '';
  const urlToken = searchParams.get('token') || '';

  const [workerId, setWorkerId] = useState(urlId);
  const [token, setToken] = useState(urlToken);

  const [inputWorkerId, setInputWorkerId] = useState(urlId);
  const [inputToken, setInputToken] = useState(urlToken);

  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [workerData, setWorkerData] = useState<Worker | null>(null);

  const [isUpdating, setIsUpdating] = useState(false);
  const [updateSuccessMsg, setUpdateSuccessMsg] = useState<string | null>(null);
  const [updateErrorMsg, setUpdateErrorMsg] = useState<string | null>(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = useForm<UpdateFormData>({
    resolver: zodResolver(updateSchema) as any,
    mode: 'onTouched',
  });

  const selectedPrimaryDomain = watch('primaryDomain');
  const selectedAdditionalDomains = watch('additionalDomains') || [];
  const selectedSubfields = watch('subfields') || [];
  const shortIntroText = watch('shortIntro') || '';

  const activeDomains = [selectedPrimaryDomain, ...selectedAdditionalDomains].filter(Boolean);
  const availableSubfields = Array.from(
    new Map(
      activeDomains
        .flatMap((domainId) => getSubfields(domainId))
        .map((subfield) => [subfield.id, subfield])
    ).values()
  );

  // Fetch worker function
  const fetchWorker = async (idToFetch: string, tokenToUse: string) => {
    if (!idToFetch || !tokenToUse) return;

    setIsLoading(true);
    setFetchError(null);
    setUpdateSuccessMsg(null);
    setUpdateErrorMsg(null);

    try {
      const res = await fetch(
        `/api/workers/${encodeURIComponent(idToFetch)}?token=${encodeURIComponent(tokenToUse)}`
      );
      const json = await res.json();

      if (!res.ok) {
        throw new Error(
          json.error || 'Failed to retrieve profile. Please check your ID and token.'
        );
      }

      const w: Worker = json.worker;
      setWorkerData(w);
      setWorkerId(idToFetch);
      setToken(tokenToUse);

      // Pre-fill form
      reset({
        fullName: w.fullName || '',
        city: w.city || '',
        country: w.country || '',
        university: w.university || '',
        degree: w.degree || '',
        department: w.department || '',
        currentSemester: w.currentSemester || '',
        graduationYear: w.graduationYear || '',
        primaryDomain: w.primaryDomain || '',
        additionalDomains: w.additionalDomains || [],
        subfields: w.subfields || [],
        specialization: w.specialization || '',
        technicalSkills: w.technicalSkills || [],
        softwareTools: w.softwareTools || [],
        experienceLevel: w.experienceLevel || 'Intermediate',
        previousProjects: w.previousProjects || '',
        portfolioLink: w.portfolioLink || '',
        availability: w.availability || 'Part-time',
        workArrangement: w.workArrangement || 'Remote',
        expectedCharges: w.expectedCharges || '',
        shortIntro: w.shortIntro || '',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load profile.';
      setFetchError(msg);
      setWorkerData(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto fetch if URL params provided
  useEffect(() => {
    if (urlId && urlToken) {
      fetchWorker(urlId, urlToken);
    }
  }, [urlId, urlToken]);

  // Handle manual login/access
  const handleAccessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputWorkerId.trim() || !inputToken.trim()) {
      setFetchError('Both Worker ID and Edit Token are required.');
      return;
    }
    // Update URL query params without full reload
    router.push(
      `/update?id=${encodeURIComponent(inputWorkerId.trim())}&token=${encodeURIComponent(
        inputToken.trim()
      )}`
    );
    fetchWorker(inputWorkerId.trim(), inputToken.trim());
  };

  // Handle Form Update (PATCH)
  const onSave = async (data: UpdateFormData) => {
    if (!workerId || !token) return;

    setIsUpdating(true);
    setUpdateSuccessMsg(null);
    setUpdateErrorMsg(null);

    try {
      const res = await fetch(
        `/api/workers/${encodeURIComponent(workerId)}/update?token=${encodeURIComponent(token)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        }
      );

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || 'Failed to update profile.');
      }

      setUpdateSuccessMsg('Your profile has been successfully updated.');
      setWorkerData((prev) => (prev ? { ...prev, ...data } : null));

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Update failed.';
      setUpdateErrorMsg(msg);
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle Account Deletion (DELETE)
  const handleDelete = async () => {
    if (!workerId || !token) return;

    setIsDeleting(true);
    setUpdateErrorMsg(null);

    try {
      const res = await fetch(
        `/api/workers/${encodeURIComponent(workerId)}/update?token=${encodeURIComponent(token)}`,
        {
          method: 'DELETE',
        }
      );

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || 'Failed to delete profile.');
      }

      setIsDeleted(true);
      setShowDeleteModal(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Deletion failed.';
      setUpdateErrorMsg(msg);
      setShowDeleteModal(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 text-white pb-24">
      {/* Navbar Header */}
      <header className="glass-nav sticky top-0 z-40 py-4 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <a href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <Logo size={32} />
          </a>
          <a
            href="/"
            className="btn-ghost text-xs sm:text-sm flex items-center gap-1.5 text-gray-300 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-10">
        {/* Title */}
        <div className="text-center mb-8">
          <span className="text-blue-electric text-xs font-semibold tracking-widest uppercase bg-blue-electric/10 border border-blue-electric/20 px-3.5 py-1.5 rounded-full inline-block mb-3">
            Member Portal
          </span>
          <h1 className="section-title text-3xl sm:text-4xl font-bold">
            Manage & Update <span className="glow-text">Profile</span>
          </h1>
          <p className="text-gray-400 text-sm max-w-lg mx-auto mt-2">
            Update your expertise, skills, availability, and contact preferences, or request data
            deletion.
          </p>
        </div>

        {/* Deleted State */}
        {isDeleted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-8 sm:p-12 text-center max-w-lg mx-auto border-red-500/30"
          >
            <div className="w-16 h-16 mx-auto rounded-full bg-red-500/10 border border-red-500/40 flex items-center justify-center mb-5">
              <Trash2 className="w-8 h-8 text-red-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Profile Deleted</h2>
            <p className="text-gray-300 text-sm mb-6">
              Your member profile and associated records have been deleted in compliance with your
              request. You will no longer be considered for project allocations.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href="/" className="btn-primary text-sm">
                Return to Home
              </a>
              <a href="/#join" className="btn-secondary text-sm">
                Register Anew
              </a>
            </div>
          </motion.div>
        ) : !workerData ? (
          /* Step A: Token/ID Entry Card (when no profile loaded) */
          <div className="max-w-md mx-auto">
            <div className="glass-card p-6 sm:p-8">
              <div className="w-12 h-12 rounded-xl bg-blue-electric/15 border border-blue-electric/30 flex items-center justify-center mb-4 text-blue-glow">
                <KeyRound className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-white mb-1">Access Your Profile</h2>
              <p className="text-xs text-gray-400 mb-6">
                Enter your Worker ID and secret Edit Token received during registration to view and
                edit your profile.
              </p>

              {fetchError && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <p>{fetchError}</p>
                </div>
              )}

              <form onSubmit={handleAccessSubmit} className="space-y-4">
                <div>
                  <label htmlFor="input-worker-id" className="label-text">
                    Worker ID
                  </label>
                  <input
                    id="input-worker-id"
                    type="text"
                    value={inputWorkerId}
                    onChange={(e) => setInputWorkerId(e.target.value)}
                    placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000"
                    className="input-field font-mono text-xs sm:text-sm"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="input-token" className="label-text">
                    Edit Token
                  </label>
                  <input
                    id="input-token"
                    type="text"
                    value={inputToken}
                    onChange={(e) => setInputToken(e.target.value)}
                    placeholder="Enter your secret token"
                    className="input-field font-mono text-xs sm:text-sm"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2 mt-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <span>Access Profile</span>
                  )}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-blue-electric/15 text-center">
                <p className="text-xs text-gray-400">
                  Don't have a profile yet?{' '}
                  <a href="/#join" className="text-blue-glow hover:underline">
                    Register here
                  </a>
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Step B: Pre-filled Update Form (Steps 1-4 fields) */
          <div className="space-y-6">
            {/* Success Banner */}
            {updateSuccessMsg && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>{updateSuccessMsg}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setUpdateSuccessMsg(null)}
                  className="text-emerald-400 hover:text-emerald-200"
                >
                  &times;
                </button>
              </motion.div>
            )}

            {/* Error Banner */}
            {updateErrorMsg && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                  <span>{updateErrorMsg}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setUpdateErrorMsg(null)}
                  className="text-red-400 hover:text-red-200"
                >
                  &times;
                </button>
              </motion.div>
            )}

            {/* Profile Overview Card */}
            <div className="glass-card p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-blue-electric/30">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-glow">
                    Authenticated Member
                  </span>
                  <span className="status-badge bg-blue-electric/20 text-blue-soft border border-blue-electric/30">
                    {workerData.status || 'Active'}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
                  {workerData.fullName}
                </h2>
                <p className="text-xs text-gray-400 font-mono mt-0.5">ID: {workerId}</p>
              </div>

              <div className="flex items-center gap-2 self-stretch sm:self-auto">
                <button
                  type="button"
                  onClick={() => {
                    setWorkerData(null);
                    setWorkerId('');
                    setToken('');
                    router.push('/update');
                  }}
                  className="btn-ghost text-xs text-gray-400 hover:text-white"
                >
                  Switch Profile
                </button>
              </div>
            </div>

            {/* Main Form */}
            <form onSubmit={handleSubmit(onSave as any)} noValidate className="space-y-6">
              {/* STEP 1: Personal Info */}
              <div className="glass-card p-5 sm:p-7 space-y-4">
                <div className="border-b border-blue-electric/15 pb-2.5">
                  <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <User className="w-4 h-4 text-blue-glow" />
                    Personal Information
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="sm:col-span-2">
                    <label htmlFor="up-fullName" className="label-text">
                      Full Name <span className="text-blue-electric">*</span>
                    </label>
                    <input
                      id="up-fullName"
                      type="text"
                      {...register('fullName')}
                      className={`input-field ${errors.fullName ? 'border-red-500' : ''}`}
                    />
                    {errors.fullName && (
                      <p className="text-xs text-red-400 mt-1">{errors.fullName.message}</p>
                    )}
                  </div>

                  {/* Email (Read-only) */}
                  <div>
                    <label className="label-text">Email Address</label>
                    <input
                      type="email"
                      value={workerData.email}
                      disabled
                      className="input-field bg-navy-950/80 text-gray-400 cursor-not-allowed border-gray-700/50"
                      title="Email is permanent to preserve account identity"
                    />
                    <span className="text-[10px] text-gray-400 block mt-1">
                      Account email cannot be modified directly.
                    </span>
                  </div>

                  {/* WhatsApp */}
                  <div>
                    <label className="label-text">WhatsApp Number</label>
                    <input
                      type="tel"
                      value={workerData.whatsapp}
                      disabled
                      className="input-field bg-navy-950/80 text-gray-400 cursor-not-allowed border-gray-700/50"
                    />
                    <span className="text-[10px] text-gray-400 block mt-1">
                      Registered phone contact.
                    </span>
                  </div>

                  {/* City */}
                  <div>
                    <label htmlFor="up-city" className="label-text">
                      City <span className="text-blue-electric">*</span>
                    </label>
                    <input
                      id="up-city"
                      type="text"
                      {...register('city')}
                      className={`input-field ${errors.city ? 'border-red-500' : ''}`}
                    />
                    {errors.city && (
                      <p className="text-xs text-red-400 mt-1">{errors.city.message}</p>
                    )}
                  </div>

                  {/* Country */}
                  <div>
                    <label htmlFor="up-country" className="label-text">
                      Country <span className="text-blue-electric">*</span>
                    </label>
                    <input
                      id="up-country"
                      type="text"
                      {...register('country')}
                      className={`input-field ${errors.country ? 'border-red-500' : ''}`}
                    />
                    {errors.country && (
                      <p className="text-xs text-red-400 mt-1">{errors.country.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* STEP 2: Education */}
              <div className="glass-card p-5 sm:p-7 space-y-4">
                <div className="border-b border-blue-electric/15 pb-2.5">
                  <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-blue-glow" />
                    Educational Background
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="up-university" className="label-text">
                      University / Institute
                    </label>
                    <input
                      id="up-university"
                      type="text"
                      {...register('university')}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label htmlFor="up-degree" className="label-text">
                      Degree / Program
                    </label>
                    <input
                      id="up-degree"
                      type="text"
                      {...register('degree')}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label htmlFor="up-department" className="label-text">
                      Department
                    </label>
                    <input
                      id="up-department"
                      type="text"
                      {...register('department')}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label htmlFor="up-semester" className="label-text">
                      Current Semester
                    </label>
                    <input
                      id="up-semester"
                      type="text"
                      {...register('currentSemester')}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label htmlFor="up-gradYear" className="label-text">
                      Graduation Year
                    </label>
                    <input
                      id="up-gradYear"
                      type="text"
                      {...register('graduationYear')}
                      className="input-field"
                    />
                  </div>
                </div>
              </div>

              {/* STEP 3: Professional */}
              <div className="glass-card p-5 sm:p-7 space-y-5">
                <div className="border-b border-blue-electric/15 pb-2.5">
                  <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-blue-glow" />
                    Professional Domains & Technical Skills
                  </h3>
                </div>

                {/* Primary Domain */}
                <div>
                  <label htmlFor="up-primaryDomain" className="label-text">
                    Primary Domain <span className="text-blue-electric">*</span>
                  </label>
                  <select
                    id="up-primaryDomain"
                    {...register('primaryDomain')}
                    className="select-field bg-navy-800 text-white"
                  >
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
                </div>

                {/* Additional Domains */}
                <div className="bg-navy-800/40 border border-blue-electric/15 rounded-xl p-4 space-y-2">
                  <label className="text-xs font-semibold text-gray-200 block">
                    Additional Domains
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-44 overflow-y-auto p-1">
                    {DOMAINS.filter((d) => d.id !== selectedPrimaryDomain).map((domain) => {
                      const isChecked = selectedAdditionalDomains.includes(domain.id);
                      return (
                        <label
                          key={domain.id}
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
                            className="rounded border-blue-electric/30 bg-navy-900 text-blue-electric focus:ring-0"
                          />
                          <span className="truncate">{domain.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Subfields */}
                {availableSubfields.length > 0 && (
                  <div className="bg-navy-800/40 border border-blue-electric/15 rounded-xl p-4 space-y-2">
                    <label className="text-xs font-semibold text-gray-200 block">
                      Subfields & Specializations
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1">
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
                              className="rounded border-blue-electric/30 bg-navy-900 text-blue-electric focus:ring-0"
                            />
                            <span>{subfield.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Specialization */}
                <div>
                  <label htmlFor="up-specialization" className="label-text">
                    Area of Specialization
                  </label>
                  <input
                    id="up-specialization"
                    type="text"
                    {...register('specialization')}
                    className="input-field"
                  />
                </div>

                {/* Technical Skills */}
                <div>
                  <label className="label-text">Technical Skills</label>
                  <Controller
                    name="technicalSkills"
                    control={control}
                    render={({ field }) => (
                      <TagInput
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Add skill and press Enter or comma..."
                      />
                    )}
                  />
                </div>

                {/* Software Tools */}
                <div>
                  <label className="label-text">Software & Tools</label>
                  <Controller
                    name="softwareTools"
                    control={control}
                    render={({ field }) => (
                      <TagInput
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Add software and press Enter or comma..."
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
                        className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer text-xs font-semibold transition-all ${
                          watch('experienceLevel') === level
                            ? 'bg-blue-electric/20 border-blue-electric text-white shadow-glow-sm'
                            : 'bg-navy-800/60 border-blue-electric/15 text-gray-300 hover:border-blue-electric/40'
                        }`}
                      >
                        <input
                          type="radio"
                          value={level}
                          {...register('experienceLevel')}
                          className="text-blue-electric focus:ring-0"
                        />
                        <span>{level}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Previous Projects */}
                <div>
                  <label htmlFor="up-prevProjects" className="label-text">
                    Previous Projects
                  </label>
                  <textarea
                    id="up-prevProjects"
                    rows={3}
                    {...register('previousProjects')}
                    className="textarea-field text-sm"
                  />
                </div>

                {/* Portfolio Link */}
                <div>
                  <label htmlFor="up-portfolioLink" className="label-text">
                    Portfolio / Website Link
                  </label>
                  <input
                    id="up-portfolioLink"
                    type="url"
                    {...register('portfolioLink')}
                    className={`input-field ${errors.portfolioLink ? 'border-red-500' : ''}`}
                  />
                  {errors.portfolioLink && (
                    <p className="text-xs text-red-400 mt-1">{errors.portfolioLink.message}</p>
                  )}
                </div>
              </div>

              {/* STEP 4: Collaboration */}
              <div className="glass-card p-5 sm:p-7 space-y-5">
                <div className="border-b border-blue-electric/15 pb-2.5">
                  <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-glow" />
                    Collaboration Preferences
                  </h3>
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
                        className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer text-xs font-semibold transition-all ${
                          watch('availability') === avail
                            ? 'bg-blue-electric/20 border-blue-electric text-white shadow-glow-sm'
                            : 'bg-navy-800/60 border-blue-electric/15 text-gray-300 hover:border-blue-electric/40'
                        }`}
                      >
                        <input
                          type="radio"
                          value={avail}
                          {...register('availability')}
                          className="text-blue-electric focus:ring-0"
                        />
                        <span>{avail}</span>
                      </label>
                    ))}
                  </div>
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
                        className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer text-xs font-semibold transition-all ${
                          watch('workArrangement') === arr
                            ? 'bg-blue-electric/20 border-blue-electric text-white shadow-glow-sm'
                            : 'bg-navy-800/60 border-blue-electric/15 text-gray-300 hover:border-blue-electric/40'
                        }`}
                      >
                        <input
                          type="radio"
                          value={arr}
                          {...register('workArrangement')}
                          className="text-blue-electric focus:ring-0"
                        />
                        <span>{arr}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Expected Charges */}
                <div>
                  <label htmlFor="up-charges" className="label-text">
                    Expected Project Charges
                  </label>
                  <input
                    id="up-charges"
                    type="text"
                    {...register('expectedCharges')}
                    className="input-field"
                  />
                </div>

                {/* Short Introduction */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="up-shortIntro" className="label-text mb-0">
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
                    id="up-shortIntro"
                    rows={4}
                    maxLength={550}
                    {...register('shortIntro')}
                    className={`textarea-field text-sm ${errors.shortIntro ? 'border-red-500' : ''}`}
                  />
                  {errors.shortIntro && (
                    <p className="text-xs text-red-400 mt-1">{errors.shortIntro.message}</p>
                  )}
                </div>
              </div>

              {/* Action Buttons Bar */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-blue-electric/15">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-red-500/40 text-red-400 hover:bg-red-500/15 hover:border-red-500 transition-all text-xs sm:text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Request Deletion</span>
                </button>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="btn-primary w-full sm:w-auto px-8 py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isUpdating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving Changes...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {showDeleteModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card max-w-md w-full p-6 border-red-500/40 shadow-[0_0_40px_rgba(239,68,68,0.2)]"
              >
                <div className="w-12 h-12 rounded-full bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 mb-4">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Delete Your Profile?</h3>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed mb-6">
                  This action will mark your account as deleted and immediately remove your profile
                  from ongoing project allocations and candidate searches. This action cannot be
                  reversed.
                </p>

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowDeleteModal(false)}
                    disabled={isDeleting}
                    className="btn-ghost text-xs sm:text-sm text-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="bg-red-600 hover:bg-red-500 text-white font-semibold px-5 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    {isDeleting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Deleting...</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4" />
                        <span>Confirm Deletion</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default function UpdatePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-navy-950 flex items-center justify-center text-blue-soft">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      }
    >
      <UpdateProfileContent />
    </Suspense>
  );
}
