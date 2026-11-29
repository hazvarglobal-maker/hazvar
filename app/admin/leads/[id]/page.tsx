'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Briefcase,
  User,
  Building,
  Mail,
  Phone,
  MapPin,
  Calendar,
  DollarSign,
  Layers,
  Sparkles,
  UserCheck,
  FolderKanban,
  Trash2,
  Check,
  AlertCircle,
  Clock,
  History,
  MessageSquare,
  Plus,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import type { Lead, LeadStatus, Worker } from '@/lib/schemas';

const LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Quoted',
  'In Progress',
  'Delivered',
  'Closed',
];

interface ScoredWorker {
  worker: Worker;
  score: number;
  matchReasons: string[];
}

export default function LeadDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [lead, setLead] = useState<Lead | null>(null);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingPriority, setSavingPriority] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [converting, setConverting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    if (!id) return;
    async function loadData() {
      try {
        setLoading(true);
        const [leadRes, workersRes] = await Promise.all([
          fetch(`/api/admin/leads/${id}`),
          fetch('/api/admin/workers?pageSize=200'),
        ]);

        if (!leadRes.ok) throw new Error('Lead not found');
        const leadData = await leadRes.json();
        const workersData = workersRes.ok ? await workersRes.json() : { workers: [] };

        setLead(leadData.lead);
        setWorkers(workersData.workers || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const patchLead = async (patch: Partial<Lead>, successMsg?: string) => {
    if (!lead) return;
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        const data = await res.json();
        setLead(data.lead);
        if (successMsg) showToast(successMsg);
      }
    } catch {
      showToast('Failed to save changes.');
    }
  };

  const handleStatusChange = async (newStatus: LeadStatus) => {
    setSavingStatus(true);
    await patchLead({ status: newStatus }, `Status updated to ${newStatus}`);
    setSavingStatus(false);
  };

  const handlePriorityChange = async (newPriority: 'Low' | 'Medium' | 'High') => {
    setSavingPriority(true);
    await patchLead({ priority: newPriority }, `Priority changed to ${newPriority}`);
    setSavingPriority(false);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim() || !lead) return;
    setSavingNote(true);
    const noteObj = {
      id: crypto.randomUUID(),
      note: newNote.trim(),
      timestamp: new Date().toISOString(),
    };
    const updatedNotes = [noteObj, ...(lead.adminNotes || [])];
    await patchLead({ adminNotes: updatedNotes }, 'Admin note saved');
    setNewNote('');
    setSavingNote(false);
  };

  const handleAssignWorker = async (workerId: string) => {
    if (!lead) return;
    const currentAssigned = lead.assignedWorkers || [];
    const isAssigned = currentAssigned.includes(workerId);
    const updated = isAssigned
      ? currentAssigned.filter((w) => w !== workerId)
      : [...currentAssigned, workerId];

    await patchLead(
      { assignedWorkers: updated },
      isAssigned ? 'Worker unassigned' : 'Worker assigned to lead',
    );
  };

  const handleConvertToProject = async () => {
    if (!lead || converting) return;
    setConverting(true);
    try {
      const res = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: lead.projectTitle,
          description: lead.projectDescription,
          domains: lead.domains,
          budget: lead.budget,
          deadline: lead.deadline,
          leadId: lead.id,
          assignedWorkers: lead.assignedWorkers || [],
          status: 'Planning',
        }),
      });

      if (res.ok) {
        const data = await res.json();
        await patchLead({ convertedToProjectId: data.project.id });
        showToast('Successfully converted lead to active project!');
        router.push('/admin/projects');
      } else {
        showToast('Failed to convert project.');
      }
    } catch {
      showToast('Network error while converting.');
    } finally {
      setConverting(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, { method: 'DELETE' });
      if (res.ok) {
        router.push('/admin/leads');
      } else {
        showToast('Failed to delete lead.');
      }
    } catch {
      showToast('Network error while deleting lead.');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  // Worker Suggestion Scoring Algorithm
  const suggestedWorkers: ScoredWorker[] = React.useMemo(() => {
    if (!lead || workers.length === 0) return [];

    const leadDomains = lead.domains || [];

    const scored = workers.map((w) => {
      let score = 20; // baseline
      const reasons: string[] = [];

      // Primary Domain match
      if (leadDomains.includes(w.primaryDomain)) {
        score += 45;
        reasons.push(`Primary Domain (${w.primaryDomain.replace(/-/g, ' ')})`);
      } else if (w.additionalDomains?.some((d) => leadDomains.includes(d))) {
        score += 25;
        reasons.push('Secondary Domain match');
      }

      // Experience level
      if (w.experienceLevel === 'Experienced') {
        score += 15;
        reasons.push('Experienced senior');
      } else if (w.experienceLevel === 'Intermediate') {
        score += 10;
      }

      // Availability
      if (w.availability === 'Full-time' || w.availability === 'Project-based') {
        score += 10;
      }

      // Rating boost
      if (w.rating) {
        score += Math.min(10, w.rating * 2);
      }

      return {
        worker: w,
        score: Math.min(98, score),
        matchReasons: reasons,
      };
    });

    return scored.sort((a, b) => b.score - a.score).slice(0, 5);
  }, [lead, workers]);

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

  if (!lead) {
    return (
      <div className="text-center py-20 admin-card">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-white">Lead Not Found</h2>
        <p className="text-sm text-gray-400 mt-1">This lead record does not exist or has been removed.</p>
        <Link href="/admin/leads" className="btn-secondary inline-block mt-4 text-xs py-2 px-4">
          Back to Leads
        </Link>
      </div>
    );
  }

  const cleanPhone = lead.whatsapp ? lead.whatsapp.replace(/[^0-9]/g, '') : '';

  return (
    <div className="space-y-6 pb-12 animate-fade-in-up">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-blue-electric text-white shadow-glow flex items-center gap-3 text-sm animate-fade-in-up">
          <Check className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-navy-800">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/leads"
            className="p-2 rounded-xl bg-navy-800 border border-navy-700 text-gray-400 hover:text-white hover:border-blue-electric/40 transition-colors"
            title="Back to Leads"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-display font-bold text-white tracking-tight">{lead.projectTitle}</h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-electric/20 text-blue-glow border border-blue-electric/30">
                {lead.status}
              </span>
            </div>
            <p className="text-gray-400 text-xs mt-0.5">
              Ref ID: <span className="font-mono text-gray-300 font-semibold">{lead.referenceId}</span> &bull; Submitted{' '}
              {new Date(lead.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Delete button */}
        <button
          onClick={() => setShowDeleteModal(true)}
          className="text-xs text-red-400 hover:text-red-300 bg-red-950/30 hover:bg-red-950/60 border border-red-500/20 py-2 px-3 rounded-lg flex items-center gap-1.5 self-start sm:self-auto transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete Lead</span>
        </button>
      </div>

      {/* Main Grid: Details (2 cols) & Controls Sidebar (1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section: Project Overview */}
          <div className="admin-card space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-navy-700/80 text-blue-electric">
              <Briefcase className="w-5 h-5" />
              <h2 className="text-base font-semibold text-white">Project Scope & Specifications</h2>
            </div>

            <div>
              <span className="text-xs font-semibold text-gray-400 block mb-1">Target Domains</span>
              <div className="flex flex-wrap gap-2">
                {(lead.domains || []).map((dom) => (
                  <span
                    key={dom}
                    className="px-3 py-1 rounded-full bg-blue-electric/20 text-blue-glow border border-blue-electric/40 text-xs font-medium"
                  >
                    {dom.replace(/-/g, ' ')}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-2">
              <div>
                <span className="text-gray-400 block mb-0.5">Target Budget</span>
                <span className="text-white font-medium text-sm flex items-center gap-1">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  {lead.budget || 'Not specified'}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Estimated Deadline</span>
                <span className="text-white font-medium text-sm flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-blue-electric" />
                  {lead.deadline || 'Flexible'}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Priority Level</span>
                <span className="text-white font-medium text-sm">{lead.priority || 'Medium'}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-navy-800">
              <span className="text-xs font-semibold text-gray-400 block mb-2">Detailed Project Description</span>
              <p className="text-xs text-gray-200 leading-relaxed bg-navy-900/80 p-4 rounded-xl border border-navy-700/80 whitespace-pre-wrap">
                {lead.projectDescription}
              </p>
            </div>
          </div>

          {/* Section: Client Information */}
          <div className="admin-card space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-navy-700/80 text-blue-electric">
              <User className="w-5 h-5" />
              <h2 className="text-base font-semibold text-white">Client & Organization Details</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-gray-400 block mb-0.5">Contact Name</span>
                <span className="text-white font-medium text-sm">{lead.name}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Company / Organization</span>
                <span className="text-white font-medium">{lead.organization || 'Independent Client'}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Email</span>
                <span className="text-white font-medium">{lead.email}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">WhatsApp / Phone</span>
                <span className="text-white font-medium">{lead.whatsapp}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Country / City</span>
                <span className="text-white font-medium">{lead.countryCity || 'Not specified'}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Consent Recorded</span>
                <span className="text-gray-300">{new Date(lead.consentTimestamp).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Section: Suggest Workers Panel */}
          <div className="admin-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-navy-700/80">
              <div className="flex items-center gap-2 text-blue-electric">
                <Sparkles className="w-5 h-5 text-blue-glow" />
                <h2 className="text-base font-semibold text-white">Suggested Worker Matches</h2>
              </div>
              <span className="text-xs text-gray-400">Scored by domain & experience</span>
            </div>

            {suggestedWorkers.length === 0 ? (
              <p className="text-xs text-gray-500 py-4 text-center">No matching candidate workers found.</p>
            ) : (
              <div className="space-y-3">
                {suggestedWorkers.map(({ worker: w, score, matchReasons }) => {
                  const isAssigned = (lead.assignedWorkers || []).includes(w.id);
                  return (
                    <div
                      key={w.id}
                      className="p-3.5 rounded-xl bg-navy-900/80 border border-navy-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-full bg-navy-800 border border-blue-electric/30 flex items-center justify-center font-bold text-white text-xs shrink-0">
                          {w.fullName.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/admin/workers/${w.id}`}
                              className="font-semibold text-white hover:text-blue-glow transition-colors"
                            >
                              {w.fullName}
                            </Link>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-electric/20 text-blue-soft border border-blue-electric/30">
                              {score}% match
                            </span>
                          </div>
                          <p className="text-gray-400 text-[11px] mt-0.5">
                            {w.primaryDomain.replace(/-/g, ' ')} &bull; {w.experienceLevel} &bull; {w.availability}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {matchReasons.map((reason, i) => (
                              <span key={i} className="text-[10px] text-gray-400 bg-navy-800 px-1.5 py-0.5 rounded">
                                {reason}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                        <button
                          type="button"
                          onClick={() => handleAssignWorker(w.id)}
                          className={`text-xs py-1.5 px-3 rounded-lg flex items-center gap-1.5 transition-all ${
                            isAssigned
                              ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-600/30'
                              : 'btn-secondary'
                          }`}
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>{isAssigned ? 'Assigned ✓' : 'Assign'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section: Admin Notes */}
          <div className="admin-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-navy-700/80">
              <div className="flex items-center gap-2 text-blue-electric">
                <MessageSquare className="w-5 h-5" />
                <h2 className="text-base font-semibold text-white">Admin Notes & Logs</h2>
              </div>
              <span className="text-xs text-gray-400">{(lead.adminNotes || []).length} notes</span>
            </div>

            <form onSubmit={handleAddNote} className="space-y-3">
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                rows={3}
                placeholder="Add meeting notes, agreed scope details, quotation adjustments..."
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

            <div className="space-y-2.5 pt-2">
              {(lead.adminNotes || []).length === 0 ? (
                <p className="text-xs text-gray-500 py-3 text-center">No notes recorded yet.</p>
              ) : (
                lead.adminNotes.map((note) => (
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

          {/* Section: Status History Timeline */}
          {lead.statusHistory && lead.statusHistory.length > 0 && (
            <div className="admin-card space-y-4">
              <div className="flex items-center gap-2 text-blue-electric pb-3 border-b border-navy-700/80">
                <History className="w-5 h-5" />
                <h2 className="text-base font-semibold text-white">Status History Progression</h2>
              </div>
              <div className="space-y-2 text-xs">
                {lead.statusHistory.map((sh, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2 border-b border-navy-800 last:border-0">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-electric" />
                      <span className="font-medium text-white">{sh.status}</span>
                      <span className="text-gray-500 text-[11px]">by {sh.changedBy}</span>
                    </div>
                    <span className="text-gray-400 text-[11px]">{new Date(sh.timestamp).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Pipeline Controls & Actions */}
        <div className="space-y-6">
          {/* Pipeline Status */}
          <div className="admin-card space-y-4">
            <h3 className="text-sm font-semibold text-white">Lead Pipeline Status</h3>
            <div>
              <label className="text-xs text-gray-400 block mb-1.5">Change Status</label>
              <select
                value={lead.status}
                onChange={(e) => handleStatusChange(e.target.value as LeadStatus)}
                disabled={savingStatus}
                className="select-field text-xs py-2.5 font-medium"
              >
                {LEAD_STATUSES.map((st) => (
                  <option key={st} value={st} className="bg-navy-900 text-white">
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1.5">Priority</label>
              <select
                value={lead.priority || 'Medium'}
                onChange={(e) => handlePriorityChange(e.target.value as 'Low' | 'Medium' | 'High')}
                disabled={savingPriority}
                className="select-field text-xs py-2"
              >
                <option value="Low" className="bg-navy-900 text-white">Low Priority</option>
                <option value="Medium" className="bg-navy-900 text-white">Medium Priority</option>
                <option value="High" className="bg-navy-900 text-white">High Priority</option>
              </select>
            </div>
          </div>

          {/* Project Conversion */}
          <div className="admin-card space-y-3">
            <h3 className="text-sm font-semibold text-white">Project Lifecycle</h3>
            {lead.convertedToProjectId ? (
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs">
                <p className="text-emerald-300 font-semibold mb-1">Converted to Project</p>
                <p className="text-gray-400 text-[11px] mb-3">This lead has been graduated into an active project.</p>
                <Link
                  href="/admin/projects"
                  className="btn-secondary w-full text-xs py-2 flex items-center justify-center gap-1.5"
                >
                  <FolderKanban className="w-3.5 h-3.5" />
                  <span>View in Projects</span>
                </Link>
              </div>
            ) : (
              <div>
                <p className="text-xs text-gray-400 mb-3">
                  Graduating this lead will initialize a dedicated project workspace and preserve assigned team members.
                </p>
                <button
                  type="button"
                  onClick={handleConvertToProject}
                  disabled={converting}
                  className="btn-primary w-full text-xs py-2.5 flex items-center justify-center gap-2"
                >
                  {converting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FolderKanban className="w-4 h-4" />
                  )}
                  <span>Convert to Active Project</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Communication */}
          <div className="admin-card space-y-3">
            <h3 className="text-sm font-semibold text-white">Client Contacts</h3>
            {lead.whatsapp ? (
              <a
                href={`https://wa.me/${cleanPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-emerald-400 hover:border-emerald-500 hover:bg-emerald-500/10"
              >
                <Phone className="w-4 h-4" />
                <span>WhatsApp Client</span>
              </a>
            ) : null}

            <a
              href={`mailto:${lead.email}`}
              className="btn-secondary w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold"
            >
              <Mail className="w-4 h-4" />
              <span>Send Email Proposal</span>
            </a>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-fade-in-up">
          <div className="admin-card max-w-md w-full border border-red-500/30 space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-bold text-white">Delete Lead Record</h3>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              Are you sure you want to delete lead <span className="font-semibold text-white">&ldquo;{lead.projectTitle}&rdquo;</span>?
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
