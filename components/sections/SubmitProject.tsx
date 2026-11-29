'use client';

import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FolderPlus,
  CheckCircle2,
  AlertCircle,
  Upload,
  X,
  FileText,
  Copy,
  Check,
  Loader2,
  Building,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { DOMAINS } from '@/lib/domains';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB per file
const MAX_ATTACHMENTS = 3;
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg'];

const leadFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  organization: z.string().trim().max(200).optional(),
  email: z.string().trim().email('Please enter a valid email address'),
  whatsapp: z
    .string()
    .trim()
    .min(7, 'WhatsApp number is required (min 7 digits)')
    .max(20)
    .regex(/^[0-9+() -]+$/, 'Invalid phone number format'),
  countryCity: z.string().trim().max(200).optional(),
  projectTitle: z.string().trim().min(3, 'Project title must be at least 3 characters').max(200),
  domains: z.array(z.string()).min(1, 'Please select at least one technical domain needed'),
  projectDescription: z
    .string()
    .trim()
    .min(20, 'Please describe your project (minimum 20 characters)')
    .max(5000, 'Description cannot exceed 5000 characters'),
  budget: z.string().trim().max(200).optional(),
  deadline: z.string().trim().optional(),
  priority: z.enum(['Low', 'Medium', 'High'] as const).default('Medium'),
  consentGiven: z.literal(true, {
    error: 'You must agree to the consent terms',
  }),
  honeypot: z.string().max(0).optional(),
});

type LeadFormData = z.infer<typeof leadFormSchema>;

export default function SubmitProject() {
  const [formStartTime, setFormStartTime] = useState<number>(0);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState<{
    referenceId: string;
    id: string;
    projectTitle: string;
  } | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    setFormStartTime(Date.now());
  }, []);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadFormSchema) as any,
    mode: 'onTouched',
    defaultValues: {
      name: '',
      organization: '',
      email: '',
      whatsapp: '',
      countryCity: '',
      projectTitle: '',
      domains: [],
      projectDescription: '',
      budget: '',
      deadline: '',
      priority: 'Medium',
      consentGiven: false as unknown as true,
      honeypot: '',
    },
  });

  const selectedDomains = watch('domains') || [];
  const projectDesc = watch('projectDescription') || '';
  const currentPriority = watch('priority');

  // Attachment handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setFileError(null);
    const newFiles: File[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (attachments.length + newFiles.length >= MAX_ATTACHMENTS) {
        setFileError(`Maximum ${MAX_ATTACHMENTS} attachments allowed.`);
        break;
      }

      if (file.size > MAX_FILE_SIZE) {
        setFileError(
          `"${file.name}" exceeds 2 MB limit (${(file.size / (1024 * 1024)).toFixed(2)} MB).`
        );
        continue;
      }

      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        setFileError(`"${file.name}" has an unsupported format. Allowed: PDF, DOC, DOCX, PNG, JPG`);
        continue;
      }

      newFiles.push(file);
    }

    if (newFiles.length > 0) {
      setAttachments((prev) => [...prev, ...newFiles]);
    }
    e.target.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
    setFileError(null);
  };

  const toggleDomain = (domainId: string) => {
    if (selectedDomains.includes(domainId)) {
      setValue(
        'domains',
        selectedDomains.filter((id) => id !== domainId),
        { shouldValidate: true }
      );
    } else {
      setValue('domains', [...selectedDomains, domainId], { shouldValidate: true });
    }
  };

  const onSubmit = async (data: LeadFormData) => {
    setIsSubmitting(true);
    setServerError(null);

    try {
      const formData = new FormData();
      formData.append('name', data.name);
      if (data.organization) formData.append('organization', data.organization);
      formData.append('email', data.email);
      formData.append('whatsapp', data.whatsapp);
      if (data.countryCity) formData.append('countryCity', data.countryCity);
      formData.append('projectTitle', data.projectTitle);

      data.domains.forEach((d) => formData.append('domains', d));
      formData.append('projectDescription', data.projectDescription);

      if (data.budget) formData.append('budget', data.budget);
      if (data.deadline) formData.append('deadline', data.deadline);
      formData.append('priority', data.priority);

      formData.append('consentGiven', 'true');
      formData.append('honeypot', data.honeypot || '');
      formData.append('formStartTime', String(formStartTime || Date.now()));

      attachments.forEach((file) => {
        formData.append('attachments', file);
      });

      const res = await fetch('/api/leads', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || 'Failed to submit project. Please verify inputs.');
      }

      setSubmissionSuccess({
        referenceId: json.referenceId,
        id: json.id,
        projectTitle: data.projectTitle,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred.';
      setServerError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyReferenceId = async () => {
    if (!submissionSuccess?.referenceId) return;
    try {
      await navigator.clipboard.writeText(submissionSuccess.referenceId);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 3000);
    } catch {
      // fallback
    }
  };

  const handleReset = () => {
    reset();
    setAttachments([]);
    setFileError(null);
    setServerError(null);
    setSubmissionSuccess(null);
    setFormStartTime(Date.now());
  };

  return (
    <section id="submit" className="py-20 px-4 sm:px-6 relative scroll-mt-16">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <span className="text-blue-electric text-xs font-semibold tracking-widest uppercase bg-blue-electric/10 border border-blue-electric/20 px-3.5 py-1.5 rounded-full inline-block mb-3">
            Client & Partner Inquiries
          </span>
          <h2 className="section-title text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
            Submit Your <span className="glow-text">Project Request</span>
          </h2>
          <p className="section-subtitle mx-auto mt-3 text-sm sm:text-base text-gray-300">
            Have an engineering, software, AI, or multidisciplinary project in mind? Connect with
            curated talent and execution teams managed under HAZVAR Projects.
          </p>
        </div>

        {/* Confirmation Screen */}
        {submissionSuccess ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 sm:p-10 border-blue-electric/40 text-center relative overflow-hidden"
          >
            <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(16,185,129,0.25)]">
              <CheckCircle2 className="w-10 h-10 text-emerald-400" />
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">
              Project Submitted Successfully!
            </h3>
            <p className="text-gray-300 max-w-lg mx-auto text-sm sm:text-base mb-8">
              Thank you for submitting{' '}
              <strong className="text-white">"{submissionSuccess.projectTitle}"</strong>. Our
              project management team has received your brief and will review it promptly.
            </p>

            {/* Reference ID Card */}
            <div className="max-w-md mx-auto bg-navy-900/90 border border-blue-electric/30 rounded-2xl p-5 sm:p-6 text-center mb-8 shadow-card">
              <label className="text-xs uppercase tracking-wider text-gray-400 font-semibold block mb-2">
                Project Reference ID
              </label>
              <div className="flex items-center justify-center gap-3 bg-navy-800/80 px-4 py-3 rounded-xl border border-blue-electric/20">
                <span className="font-mono text-base sm:text-lg text-blue-glow font-bold tracking-wider select-all">
                  {submissionSuccess.referenceId}
                </span>
                <button
                  type="button"
                  onClick={copyReferenceId}
                  className="btn-secondary px-3 py-1.5 text-xs flex items-center gap-1.5 font-semibold"
                  title="Copy Reference ID"
                >
                  {copiedRef ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedRef ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-3">
                Save this Reference ID for all communication with our coordinators.
              </p>
            </div>

            <div className="max-w-md mx-auto bg-blue-electric/5 border border-blue-electric/15 rounded-xl p-4 text-left text-xs sm:text-sm text-gray-300 mb-8 space-y-2">
              <p className="font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-soft" />
                What happens next?
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-300">
                <li>Initial scope assessment and requirement refinement (12–24h)</li>
                <li>Talent matching from our registered multidisciplinary pool</li>
                <li>Direct consultation via WhatsApp or email with a formal quote</li>
              </ul>
            </div>

            <div className="flex justify-center">
              <button type="button" onClick={handleReset} className="btn-primary text-sm">
                Submit Another Project
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="glass-card p-5 sm:p-8 md:p-10 relative">
            {/* Server Error Alert */}
            {serverError && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-red-200">Submission Error</p>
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

            <form onSubmit={handleSubmit(onSubmit as any)} noValidate className="space-y-8">
              {/* Anti-spam Honeypot */}
              <input
                type="text"
                {...register('honeypot')}
                tabIndex={-1}
                autoComplete="off"
                style={{ position: 'absolute', left: '-9999px', opacity: 0, height: 0, width: 0 }}
              />

              {/* Section 1: Client Information */}
              <div className="space-y-4">
                <div className="border-b border-blue-electric/15 pb-2">
                  <h3 className="text-base sm:text-lg font-semibold text-white flex items-center gap-2">
                    <Building className="w-4 h-4 text-blue-soft" />
                    1. Contact & Organization Information
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label htmlFor="lead-name" className="label-text">
                      Your Full Name <span className="text-blue-electric">*</span>
                    </label>
                    <input
                      id="lead-name"
                      type="text"
                      placeholder="e.g. John Doe"
                      {...register('name')}
                      className={`input-field ${errors.name ? 'border-red-500' : ''}`}
                    />
                    {errors.name && (
                      <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>
                    )}
                  </div>

                  {/* Organization */}
                  <div>
                    <label htmlFor="lead-org" className="label-text">
                      Organization / Company / Institution
                    </label>
                    <input
                      id="lead-org"
                      type="text"
                      placeholder="e.g. Innovate Tech, Self-employed, University"
                      {...register('organization')}
                      className="input-field"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="lead-email" className="label-text">
                      Email Address <span className="text-blue-electric">*</span>
                    </label>
                    <input
                      id="lead-email"
                      type="email"
                      placeholder="e.g. john@company.com"
                      {...register('email')}
                      className={`input-field ${errors.email ? 'border-red-500' : ''}`}
                    />
                    {errors.email && (
                      <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>
                    )}
                  </div>

                  {/* WhatsApp */}
                  <div>
                    <label htmlFor="lead-whatsapp" className="label-text">
                      WhatsApp Number <span className="text-blue-electric">*</span>
                    </label>
                    <input
                      id="lead-whatsapp"
                      type="tel"
                      placeholder="e.g. +923001234567"
                      {...register('whatsapp')}
                      className={`input-field ${errors.whatsapp ? 'border-red-500' : ''}`}
                    />
                    {errors.whatsapp && (
                      <p className="text-xs text-red-400 mt-1">{errors.whatsapp.message}</p>
                    )}
                  </div>

                  {/* Country/City */}
                  <div className="sm:col-span-2">
                    <label htmlFor="lead-location" className="label-text">
                      Country / City (Optional)
                    </label>
                    <input
                      id="lead-location"
                      type="text"
                      placeholder="e.g. Islamabad, Pakistan / London, UK"
                      {...register('countryCity')}
                      className="input-field"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Project Specifications */}
              <div className="space-y-5">
                <div className="border-b border-blue-electric/15 pb-2">
                  <h3 className="text-base sm:text-lg font-semibold text-white flex items-center gap-2">
                    <FolderPlus className="w-4 h-4 text-blue-soft" />
                    2. Project Scope & Requirements
                  </h3>
                </div>

                {/* Project Title */}
                <div>
                  <label htmlFor="lead-title" className="label-text">
                    Project Title <span className="text-blue-electric">*</span>
                  </label>
                  <input
                    id="lead-title"
                    type="text"
                    placeholder="e.g. AI-Powered Medical Diagnosis Web App, Drone Telemetry System"
                    {...register('projectTitle')}
                    className={`input-field ${errors.projectTitle ? 'border-red-500' : ''}`}
                  />
                  {errors.projectTitle && (
                    <p className="text-xs text-red-400 mt-1">{errors.projectTitle.message}</p>
                  )}
                </div>

                {/* Domain(s) needed */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="label-text mb-0">
                      Technical Domain(s) Needed <span className="text-blue-electric">*</span>
                    </label>
                    <span className="text-xs text-blue-soft">
                      {selectedDomains.length} selected
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mb-3">
                    Select all engineering and specialized disciplines required for this project:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto p-1 pr-2 rounded-xl bg-navy-800/30 border border-blue-electric/15">
                    {DOMAINS.map((domain) => {
                      const isSelected = selectedDomains.includes(domain.id);
                      return (
                        <div
                          key={domain.id}
                          onClick={() => toggleDomain(domain.id)}
                          className={`flex items-center gap-2.5 p-2.5 rounded-lg text-xs cursor-pointer border transition-all ${
                            isSelected
                              ? 'bg-blue-electric/20 border-blue-electric text-white font-medium shadow-glow-sm'
                              : 'bg-navy-800/60 border-blue-electric/10 text-gray-300 hover:border-blue-electric/40'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            readOnly
                            className="rounded border-blue-electric/30 bg-navy-900 text-blue-electric focus:ring-0"
                          />
                          <span className="truncate">{domain.label}</span>
                        </div>
                      );
                    })}
                  </div>
                  {errors.domains && (
                    <p className="text-xs text-red-400 mt-1.5">{errors.domains.message}</p>
                  )}
                </div>

                {/* Project Description */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="lead-desc" className="label-text mb-0">
                      Project Description <span className="text-blue-electric">*</span>
                    </label>
                    <span
                      className={`text-xs ${
                        projectDesc.length < 20
                          ? 'text-amber-400'
                          : projectDesc.length > 5000
                          ? 'text-red-400 font-bold'
                          : 'text-gray-400'
                      }`}
                    >
                      {projectDesc.length} / 5000 chars (min 20)
                    </span>
                  </div>
                  <textarea
                    id="lead-desc"
                    rows={5}
                    placeholder="Provide a detailed overview of what you want built, primary objectives, expected deliverables, existing tech stack or constraints..."
                    {...register('projectDescription')}
                    className={`textarea-field text-sm ${
                      errors.projectDescription ? 'border-red-500' : ''
                    }`}
                  />
                  {errors.projectDescription && (
                    <p className="text-xs text-red-400 mt-1">
                      {errors.projectDescription.message}
                    </p>
                  )}
                </div>

                {/* Budget Range & Deadline */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="lead-budget" className="label-text">
                      Budget Range (Optional)
                    </label>
                    <input
                      id="lead-budget"
                      type="text"
                      placeholder="e.g. $1,000 - $2,500 / PKR 150,000 / Flexible"
                      {...register('budget')}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label htmlFor="lead-deadline" className="label-text">
                      Expected Deadline (Optional)
                    </label>
                    <input
                      id="lead-deadline"
                      type="date"
                      {...register('deadline')}
                      className="input-field"
                    />
                  </div>
                </div>

                {/* Priority */}
                <div>
                  <label className="label-text">Project Priority / Timeline Urgency</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['Low', 'Medium', 'High'] as const).map((p) => {
                      const isSelected = currentPriority === p;
                      return (
                        <label
                          key={p}
                          className={`flex items-center justify-center p-3 rounded-xl border cursor-pointer text-center transition-all ${
                            isSelected
                              ? p === 'High'
                                ? 'bg-red-500/15 border-red-500 text-red-200 shadow-[0_0_15px_rgba(239,68,68,0.25)]'
                                : p === 'Medium'
                                ? 'bg-blue-electric/20 border-blue-electric text-white shadow-glow-sm'
                                : 'bg-emerald-500/15 border-emerald-500 text-emerald-200'
                              : 'bg-navy-800/60 border-blue-electric/15 text-gray-400 hover:border-blue-electric/40'
                          }`}
                        >
                          <input
                            type="radio"
                            value={p}
                            {...register('priority')}
                            className="sr-only"
                          />
                          <span className="text-xs sm:text-sm font-semibold">{p} Priority</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Attachments */}
                <div>
                  <label className="label-text">
                    Attachments / Specifications (Optional, up to 3 files, max 2MB each)
                  </label>
                  <div className="space-y-3">
                    {attachments.length < MAX_ATTACHMENTS && (
                      <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-blue-electric/25 hover:border-blue-electric/60 rounded-xl cursor-pointer bg-navy-900/40 hover:bg-navy-800/60 transition-all text-center">
                        <Upload className="w-5 h-5 text-blue-soft mb-1" />
                        <span className="text-xs font-medium text-blue-glow">
                          Add Project Document / SRS / Wireframe
                        </span>
                        <span className="text-[10px] text-gray-400">
                          PDF, DOC, DOCX, PNG, JPG (Max 2MB per file)
                        </span>
                        <input
                          type="file"
                          multiple
                          accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    )}

                    {fileError && <p className="text-xs text-red-400">{fileError}</p>}

                    {attachments.length > 0 && (
                      <div className="space-y-2">
                        {attachments.map((file, idx) => (
                          <div
                            key={`${file.name}-${idx}`}
                            className="flex items-center justify-between bg-navy-800/80 px-3.5 py-2 rounded-lg border border-blue-electric/25"
                          >
                            <div className="flex items-center gap-2 overflow-hidden">
                              <FileText className="w-4 h-4 text-blue-soft shrink-0" />
                              <span className="text-xs text-white truncate">{file.name}</span>
                              <span className="text-[10px] text-gray-400 shrink-0">
                                ({(file.size / 1024).toFixed(0)} KB)
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeAttachment(idx)}
                              className="text-gray-400 hover:text-red-400 p-1"
                              title="Remove file"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Consent Checkbox */}
                <div className="bg-navy-900/80 border border-blue-electric/20 rounded-xl p-4 sm:p-5 mt-6">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register('consentGiven')}
                      className="mt-1 h-4 w-4 rounded border-blue-electric/30 bg-navy-800 text-blue-electric focus:ring-blue-electric/40 focus:ring-offset-navy-900"
                    />
                    <span className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                      I consent to <strong className="text-white">HAZVAR Projects</strong> storing
                      and processing my submitted information for project matching, team allocation,
                      and collaboration purposes.
                      <span className="text-blue-electric ml-1">*</span>
                    </span>
                  </label>
                  {errors.consentGiven && (
                    <p className="text-xs text-red-400 mt-2 ml-7">
                      {errors.consentGiven.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t border-blue-electric/15 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary w-full sm:w-auto px-10 py-3.5 text-sm flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:pointer-events-none"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting Project...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Project</span>
                      <Sparkles className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
