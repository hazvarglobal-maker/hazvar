'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  User,
  GraduationCap,
  Briefcase,
  Layers,
  Star,
  Tag,
  MessageSquare,
  FileText,
  Download,
  Mail,
  Phone,
  ExternalLink,
  Trash2,
  Check,
  AlertCircle,
  Plus,
  X,
  History,
  Clock,
  Sparkles,
  Loader2,
} from 'lucide-react';
import type { Worker, WorkerStatus } from '@/lib/schemas';

const WORKER_STATUSES: WorkerStatus[] = [
  'New',
  'Under Review',
  'Shortlisted',
  'Approved',
  'Active',
  'On Hold',
  'Rejected',
];

export default function WorkerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [worker, setWorker] = useState<Worker | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingRating, setSavingRating] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [newNote, setNewNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    if (!id) return;
    async function loadWorker() {
      try {
        setLoading(true);
        const res = await fetch(`/api/admin/workers/${id}`);
        if (!res.ok) {
          throw new Error('Worker not found');
        }
        const data = await res.json();
        setWorker(data.worker);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadWorker();
  }, [id]);

  const patchWorker = async (patch: Partial<Worker>, successMsg?: string) => {
    if (!worker) return;
    try {
      const res = await fetch(`/api/admin/workers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        const data = await res.json();
        setWorker(data.worker);
        if (successMsg) showToast(successMsg);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to save changes.');
    }
  };

  const handleStatusChange = async (newStatus: WorkerStatus) => {
    setSavingStatus(true);
    await patchWorker({ status: newStatus }, `Status updated to ${newStatus}`);
    setSavingStatus(false);
  };

  const handleRatingChange = async (ratingVal: number) => {
    setSavingRating(true);
    await patchWorker({ rating: ratingVal }, `Rating set to ${ratingVal} stars`);
    setSavingRating(false);
  };

  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTag.trim() || !worker) return;
    const tag = newTag.trim();
    if (worker.tags?.includes(tag)) {
      setNewTag('');
      return;
    }
    const updatedTags = [...(worker.tags || []), tag];
    await patchWorker({ tags: updatedTags }, 'Tag added');
    setNewTag('');
  };

  const handleRemoveTag = async (tagToRemove: string) => {
    if (!worker) return;
    const updatedTags = (worker.tags || []).filter((t) => t !== tagToRemove);
    await patchWorker({ tags: updatedTags }, 'Tag removed');
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim() || !worker) return;
    setSavingNote(true);
    const noteObj = {
      id: crypto.randomUUID(),
      note: newNote.trim(),
      timestamp: new Date().toISOString(),
    };
    const updatedNotes = [noteObj, ...(worker.adminNotes || [])];
    await patchWorker({ adminNotes: updatedNotes }, 'Admin note recorded');
    setNewNote('');
    setSavingNote(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/workers/${id}`, { method: 'DELETE' });
      if (res.ok) {
        router.push('/admin/workers');
      } else {
        showToast('Failed to delete worker.');
      }
    } catch {
      showToast('Network error while deleting worker.');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 skeleton" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-64 skeleton" />
            <div className="h-48 skeleton" />
          </div>
          <div className="h-96 skeleton" />
        </div>
      </div>
    );
  }

  if (!worker) {
    return (
      <div className="text-center py-20 admin-card">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-white">Worker Not Found</h2>
        <p className="text-sm text-gray-400 mt-1">The requested worker record does not exist or has been removed.</p>
        <Link href="/admin/workers" className="btn-secondary inline-block mt-4 text-xs py-2 px-4">
          Return to Workers List
        </Link>
      </div>
    );
  }

  const cleanPhone = worker.whatsapp ? worker.whatsapp.replace(/[^0-9]/g, '') : '';
  const cvFilename = worker.cvPath ? worker.cvPath.split('/').pop() : null;
  const portfolioFilename = worker.portfolioFilePath ? worker.portfolioFilePath.split('/').pop() : null;

  return (
    <div className="space-y-6 pb-12 animate-fade-in-up">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-blue-electric text-white shadow-glow flex items-center gap-3 text-sm animate-fade-in-up">
          <Check className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Back button and profile header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-navy-800">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/workers"
            className="p-2 rounded-xl bg-navy-800 border border-navy-700 text-gray-400 hover:text-white hover:border-blue-electric/40 transition-colors"
            title="Back to Workers"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-display font-bold text-white tracking-tight">{worker.fullName}</h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-electric/20 text-blue-glow border border-blue-electric/30">
                {worker.status}
              </span>
            </div>
            <p className="text-gray-400 text-xs mt-0.5">
              Member ID: <span className="font-mono text-gray-300">{worker.id}</span> &bull; Registered{' '}
              {new Date(worker.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Delete Worker Trigger */}
        <button
          onClick={() => setShowDeleteModal(true)}
          className="text-xs text-red-400 hover:text-red-300 bg-red-950/30 hover:bg-red-950/60 border border-red-500/20 py-2 px-3 rounded-lg flex items-center gap-1.5 self-start sm:self-auto transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete Profile</span>
        </button>
      </div>

      {/* Main Grid: Left Profile details (2 cols) & Right Controls Sidebar (1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (Full Profile display in organized cards) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section 1: Personal Information */}
          <div className="admin-card space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-navy-700/80 text-blue-electric">
              <User className="w-5 h-5" />
              <h2 className="text-base font-semibold text-white">Personal Information</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-gray-400 block mb-0.5">Full Name</span>
                <span className="text-white font-medium text-sm">{worker.fullName}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Email Address</span>
                <span className="text-white font-medium">{worker.email}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">WhatsApp / Phone</span>
                <span className="text-white font-medium">{worker.whatsapp || 'Not provided'}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Location</span>
                <span className="text-white font-medium">
                  {worker.city}, {worker.country}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Profile Created</span>
                <span className="text-gray-300">{new Date(worker.createdAt).toLocaleString()}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Last Updated</span>
                <span className="text-gray-300">{new Date(worker.updatedAt).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Section 2: Education */}
          <div className="admin-card space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-navy-700/80 text-blue-electric">
              <GraduationCap className="w-5 h-5" />
              <h2 className="text-base font-semibold text-white">Education & Academic Background</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-gray-400 block mb-0.5">University / Institute</span>
                <span className="text-white font-medium text-sm">{worker.university || 'Not specified'}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Degree Program</span>
                <span className="text-white font-medium">{worker.degree || 'Not specified'}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Department</span>
                <span className="text-white font-medium">{worker.department || 'Not specified'}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Current Semester / Graduation Year</span>
                <span className="text-white font-medium">
                  {worker.currentSemester ? `Semester ${worker.currentSemester}` : 'Completed'} &bull;{' '}
                  {worker.graduationYear || 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Section 3: Professional Experience & Skills */}
          <div className="admin-card space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-navy-700/80 text-blue-electric">
              <Briefcase className="w-5 h-5" />
              <h2 className="text-base font-semibold text-white">Professional & Technical Expertise</h2>
            </div>

            {/* Primary & Additional Domains */}
            <div>
              <span className="text-xs font-semibold text-gray-400 block mb-2">Domains</span>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-blue-electric/20 text-blue-glow border border-blue-electric/40 text-xs font-medium">
                  ★ Primary: {worker.primaryDomain.replace(/-/g, ' ')}
                </span>
                {(worker.additionalDomains || []).map((dom) => (
                  <span
                    key={dom}
                    className="px-2.5 py-1 rounded-full bg-navy-900 border border-navy-700 text-gray-300 text-xs"
                  >
                    {dom.replace(/-/g, ' ')}
                  </span>
                ))}
              </div>
            </div>

            {/* Subfields */}
            {worker.subfields && worker.subfields.length > 0 && (
              <div>
                <span className="text-xs font-semibold text-gray-400 block mb-2">Subfields & Specialties</span>
                <div className="flex flex-wrap gap-1.5">
                  {worker.subfields.map((sub) => (
                    <span
                      key={sub}
                      className="px-2 py-0.5 rounded-md bg-navy-900/90 border border-navy-700/80 text-blue-soft text-[11px]"
                    >
                      {sub.replace(/-/g, ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Skills & Tools */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-xs font-semibold text-gray-400 block mb-2">Technical Skills</span>
                <div className="flex flex-wrap gap-1.5">
                  {(worker.technicalSkills || []).length > 0 ? (
                    worker.technicalSkills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded-lg bg-navy-900 border border-navy-700 text-gray-200 text-xs"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-gray-500">None listed</span>
                  )}
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-gray-400 block mb-2">Software & Tools</span>
                <div className="flex flex-wrap gap-1.5">
                  {(worker.softwareTools || []).length > 0 ? (
                    worker.softwareTools.map((tool) => (
                      <span
                        key={tool}
                        className="px-2.5 py-1 rounded-lg bg-navy-900 border border-navy-700 text-gray-200 text-xs"
                      >
                        {tool}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-gray-500">None listed</span>
                  )}
                </div>
              </div>
            </div>

            {/* Experience Level & Specialization */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2 border-t border-navy-800">
              <div>
                <span className="text-gray-400 block mb-0.5">Experience Seniority</span>
                <span className="text-white font-medium">{worker.experienceLevel}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Specialization</span>
                <span className="text-white font-medium">{worker.specialization || 'Generalist'}</span>
              </div>
            </div>

            {/* Previous Projects */}
            {worker.previousProjects && (
              <div className="pt-2 border-t border-navy-800">
                <span className="text-xs font-semibold text-gray-400 block mb-1">Previous Project Highlights</span>
                <p className="text-xs text-gray-300 leading-relaxed bg-navy-900/60 p-3 rounded-xl border border-navy-800 whitespace-pre-wrap">
                  {worker.previousProjects}
                </p>
              </div>
            )}

            {/* Portfolio Link */}
            {worker.portfolioLink && (
              <div className="pt-2">
                <span className="text-xs font-semibold text-gray-400 block mb-1">Online Portfolio</span>
                <a
                  href={worker.portfolioLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-electric hover:underline inline-flex items-center gap-1 font-mono"
                >
                  <span>{worker.portfolioLink}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>

          {/* Section 4: Collaboration & Preferences */}
          <div className="admin-card space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-navy-700/80 text-blue-electric">
              <Layers className="w-5 h-5" />
              <h2 className="text-base font-semibold text-white">Collaboration & Work Arrangement</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-gray-400 block mb-0.5">Availability</span>
                <span className="text-white font-medium">{worker.availability}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Work Arrangement</span>
                <span className="text-white font-medium">{worker.workArrangement}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Expected Charges / Rate</span>
                <span className="text-white font-medium">{worker.expectedCharges || 'Open to discussion'}</span>
              </div>
            </div>

            {worker.shortIntro && (
              <div className="pt-2 border-t border-navy-800">
                <span className="text-xs text-gray-400 block mb-1">Personal Introduction</span>
                <p className="text-xs text-gray-300 leading-relaxed italic bg-navy-900/60 p-3 rounded-xl border border-navy-800">
                  &ldquo;{worker.shortIntro}&rdquo;
                </p>
              </div>
            )}
          </div>

          {/* Admin Notes Section */}
          <div className="admin-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-navy-700/80">
              <div className="flex items-center gap-2 text-blue-electric">
                <MessageSquare className="w-5 h-5" />
                <h2 className="text-base font-semibold text-white">Admin Private Notes</h2>
              </div>
              <span className="text-xs text-gray-400">{(worker.adminNotes || []).length} notes</span>
            </div>

            {/* Note form */}
            <form onSubmit={handleAddNote} className="space-y-3">
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                rows={3}
                placeholder="Add confidential evaluation note, interview observations, or project assignment details..."
                className="textarea-field text-xs"
              />
              <button
                type="submit"
                disabled={savingNote || !newNote.trim()}
                className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5 disabled:opacity-50"
              >
                {savingNote ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                <span>Add Note</span>
              </button>
            </form>

            {/* Notes list */}
            <div className="space-y-2.5 pt-2">
              {(worker.adminNotes || []).length === 0 ? (
                <p className="text-xs text-gray-500 py-3 text-center">No notes added yet for this candidate.</p>
              ) : (
                worker.adminNotes.map((note) => (
                  <div key={note.id} className="p-3 bg-navy-900/80 rounded-xl border border-navy-700/80 text-xs">
                    <p className="text-gray-200 leading-relaxed whitespace-pre-wrap">{note.note}</p>
                    <span className="text-[11px] text-gray-500 block mt-2">
                      {new Date(note.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Change History Timeline */}
          {worker.changeHistory && worker.changeHistory.length > 0 && (
            <div className="admin-card space-y-4">
              <div className="flex items-center gap-2 text-blue-electric pb-3 border-b border-navy-700/80">
                <History className="w-5 h-5" />
                <h2 className="text-base font-semibold text-white">Change History Audit</h2>
              </div>
              <div className="space-y-2 text-xs">
                {worker.changeHistory.map((item, idx) => (
                  <div key={idx} className="flex items-start justify-between py-2 border-b border-navy-800 last:border-0">
                    <div>
                      <span className="font-semibold text-blue-soft capitalize">{item.field}</span>
                      <div className="text-gray-400 text-[11px] mt-0.5">
                        Changed from <span className="text-gray-300 font-mono">{String(item.oldValue ?? 'none')}</span> to{' '}
                        <span className="text-white font-mono">{String(item.newValue ?? 'none')}</span>
                      </div>
                    </div>
                    <span className="text-[11px] text-gray-500 whitespace-nowrap">
                      {new Date(item.changedAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Status, Rating, Tags, Quick Actions & Files */}
        <div className="space-y-6">
          {/* Status & Review Controls */}
          <div className="admin-card space-y-4">
            <h3 className="text-sm font-semibold text-white">Candidate Status</h3>
            <div>
              <label className="text-xs text-gray-400 block mb-1.5">Current Status</label>
              <select
                value={worker.status}
                onChange={(e) => handleStatusChange(e.target.value as WorkerStatus)}
                disabled={savingStatus}
                className="select-field text-xs py-2.5 font-medium"
              >
                {WORKER_STATUSES.map((st) => (
                  <option key={st} value={st} className="bg-navy-900 text-white">
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* Rating Stars */}
            <div className="pt-2">
              <label className="text-xs text-gray-400 block mb-1.5">Rating (1 to 5 Stars)</label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((starVal) => {
                  const filled = (worker.rating || 0) >= starVal;
                  return (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => handleRatingChange(starVal)}
                      disabled={savingRating}
                      className="p-1 text-gray-600 hover:text-yellow-400 transition-colors disabled:opacity-50"
                      title={`Rate ${starVal} Star${starVal > 1 ? 's' : ''}`}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'
                        }`}
                      />
                    </button>
                  );
                })}
                {worker.rating && (
                  <span className="text-xs font-semibold text-yellow-400 ml-2">{worker.rating}/5</span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Contact Actions */}
          <div className="admin-card space-y-3">
            <h3 className="text-sm font-semibold text-white">Direct Communication</h3>
            {worker.whatsapp ? (
              <a
                href={`https://wa.me/${cleanPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-emerald-400 hover:border-emerald-500 hover:bg-emerald-500/10"
              >
                <Phone className="w-4 h-4" />
                <span>WhatsApp Candidate</span>
              </a>
            ) : (
              <button disabled className="btn-secondary w-full py-2.5 text-xs opacity-50 cursor-not-allowed">
                No WhatsApp Number
              </button>
            )}

            <a
              href={`mailto:${worker.email}`}
              className="btn-secondary w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold"
            >
              <Mail className="w-4 h-4" />
              <span>Send Email</span>
            </a>
          </div>

          {/* Attachments / Files */}
          <div className="admin-card space-y-3">
            <h3 className="text-sm font-semibold text-white">Files & Attachments</h3>
            {worker.cvPath && cvFilename ? (
              <a
                href={`/api/admin/files/${worker.id}/${cvFilename}`}
                download
                className="flex items-center justify-between p-3 rounded-xl bg-navy-900 border border-blue-electric/20 hover:border-blue-electric/50 text-xs transition-colors"
              >
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-4 h-4 text-blue-electric shrink-0" />
                  <span className="text-white truncate">Curriculum Vitae</span>
                </div>
                <Download className="w-4 h-4 text-blue-glow shrink-0" />
              </a>
            ) : (
              <div className="p-3 rounded-xl bg-navy-900/50 border border-navy-800 text-xs text-gray-500">
                No CV uploaded
              </div>
            )}

            {worker.portfolioFilePath && portfolioFilename ? (
              <a
                href={`/api/admin/files/${worker.id}/${portfolioFilename}`}
                download
                className="flex items-center justify-between p-3 rounded-xl bg-navy-900 border border-blue-electric/20 hover:border-blue-electric/50 text-xs transition-colors"
              >
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span className="text-white truncate">Portfolio Document</span>
                </div>
                <Download className="w-4 h-4 text-cyan-400 shrink-0" />
              </a>
            ) : null}
          </div>

          {/* Tags Editor */}
          <div className="admin-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Candidate Tags</h3>
              <Tag className="w-4 h-4 text-blue-soft" />
            </div>

            {/* Tag Badges */}
            <div className="flex flex-wrap gap-1.5 min-h-[32px]">
              {(worker.tags || []).map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-blue-electric/15 text-blue-soft border border-blue-electric/30"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-red-400 transition-colors p-0.5"
                    title={`Remove ${tag}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {(worker.tags || []).length === 0 && (
                <span className="text-xs text-gray-500 italic">No tags assigned.</span>
              )}
            </div>

            {/* Add Tag Input */}
            <form onSubmit={handleAddTag} className="flex gap-2 pt-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="New tag (e.g. Lead Dev)..."
                className="input-field text-xs py-1.5"
              />
              <button type="submit" className="btn-secondary text-xs px-3 py-1.5 shrink-0">
                Add
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-fade-in-up">
          <div className="admin-card max-w-md w-full border border-red-500/30 space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-bold text-white">Delete Worker Record</h3>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              Are you sure you want to delete <span className="font-semibold text-white">{worker.fullName}</span>? This
              will soft-delete the candidate profile from active views.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="btn-ghost text-xs py-2 px-3"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="btn-primary bg-red-600 hover:bg-red-700 text-xs py-2 px-4 flex items-center gap-2"
              >
                {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
