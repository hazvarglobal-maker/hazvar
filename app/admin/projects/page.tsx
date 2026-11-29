'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  FolderKanban,
  Plus,
  Search,
  Calendar,
  Users,
  DollarSign,
  Edit2,
  Trash2,
  Check,
  AlertCircle,
  X,
  Loader2,
  Layers,
} from 'lucide-react';
import { DOMAIN_OPTIONS } from '@/lib/domains';
import type { Project, ProjectStatus } from '@/lib/schemas';

const PROJECT_STATUSES: ProjectStatus[] = [
  'Planning',
  'In Progress',
  'Review',
  'Completed',
  'On Hold',
  'Cancelled',
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formStatus, setFormStatus] = useState<ProjectStatus>('Planning');
  const [formDeadline, setFormDeadline] = useState('');
  const [formBudget, setFormBudget] = useState('');
  const [formDomains, setFormDomains] = useState<string[]>([]);
  const [formNotes, setFormNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/projects');
      if (res.ok) {
        const data = await res.json();
        setProjects(data.projects || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const openCreateModal = () => {
    setEditingProject(null);
    setFormTitle('');
    setFormDescription('');
    setFormStatus('Planning');
    setFormDeadline('');
    setFormBudget('');
    setFormDomains([]);
    setFormNotes('');
    setModalOpen(true);
  };

  const openEditModal = (p: Project) => {
    setEditingProject(p);
    setFormTitle(p.title);
    setFormDescription(p.description || '');
    setFormStatus(p.status as ProjectStatus);
    setFormDeadline(p.deadline || '');
    setFormBudget(p.budget || '');
    setFormDomains(p.domains || []);
    setFormNotes(p.notes || '');
    setModalOpen(true);
  };

  const handleDomainToggle = (val: string) => {
    setFormDomains((prev) =>
      prev.includes(val) ? prev.filter((d) => d !== val) : [...prev, val],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || submitting) return;

    setSubmitting(true);
    const payload = {
      title: formTitle.trim(),
      description: formDescription.trim(),
      status: formStatus,
      deadline: formDeadline || undefined,
      budget: formBudget || undefined,
      domains: formDomains,
      notes: formNotes || undefined,
    };

    try {
      if (editingProject) {
        // Edit
        const res = await fetch(`/api/admin/projects/${editingProject.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          showToast('Project updated successfully');
          setModalOpen(false);
          fetchProjects();
        } else {
          showToast('Failed to update project');
        }
      } else {
        // Create
        const res = await fetch('/api/admin/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          showToast('New project created successfully');
          setModalOpen(false);
          fetchProjects();
        } else {
          showToast('Failed to create project');
        }
      }
    } catch {
      showToast('Network error while saving project');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!projectToDelete || deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/projects/${projectToDelete.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        showToast('Project removed');
        setDeleteModalOpen(false);
        setProjectToDelete(null);
        fetchProjects();
      } else {
        showToast('Failed to delete project');
      }
    } catch {
      showToast('Network error while deleting project');
    } finally {
      setDeleting(false);
    }
  };

  const getStatusBadge = (status: ProjectStatus) => {
    switch (status) {
      case 'Planning':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'In Progress':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'Review':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'Completed':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'On Hold':
        return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'Cancelled':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-navy-700 text-gray-300 border-navy-600';
    }
  };

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-blue-electric text-white shadow-glow flex items-center gap-3 text-sm animate-fade-in-up">
          <Check className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-navy-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-electric/15 text-blue-glow">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-display font-bold text-white tracking-tight">Active Projects</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-electric/20 text-blue-glow border border-blue-electric/30">
                {projects.length}
              </span>
            </div>
            <p className="text-gray-400 text-xs sm:text-sm mt-0.5">
              Track project delivery, timelines, team member assignments, and milestones.
            </p>
          </div>
        </div>

        <button
          onClick={openCreateModal}
          className="btn-primary text-xs py-2.5 px-4 flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Toolbar / Search */}
      <div className="admin-card">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search project title or description..."
              className="input-field pl-9 py-2 text-xs"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="select-field py-2 text-xs"
            >
              <option value="">All Project Statuses</option>
              {PROJECT_STATUSES.map((st) => (
                <option key={st} value={st} className="bg-navy-900 text-white">
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Projects Table */}
      <div className="admin-card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-navy-700 bg-navy-900/90 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Deadline</th>
                <th className="py-3 px-4">Assigned Workers</th>
                <th className="py-3 px-4">Budget</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-700/60 text-xs">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="h-14">
                    <td colSpan={6} className="px-4 py-3">
                      <div className="h-6 skeleton w-full" />
                    </td>
                  </tr>
                ))
              ) : filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-gray-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <FolderKanban className="w-8 h-8 text-gray-500 mb-1" />
                      <span className="text-base font-semibold text-gray-300">No projects found</span>
                      <p className="text-xs text-gray-500">
                        Create your first project or convert an existing lead to get started.
                      </p>
                      <button
                        onClick={openCreateModal}
                        className="btn-primary mt-3 text-xs py-1.5 px-3 flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create Project</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProjects.map((project) => (
                  <tr
                    key={project.id}
                    onClick={() => openEditModal(project)}
                    className="admin-table-row cursor-pointer group"
                  >
                    <td className="py-3.5 px-4 font-medium text-white group-hover:text-blue-glow transition-colors max-w-[280px]">
                      <div>
                        <div className="font-semibold text-sm truncate">{project.title}</div>
                        {project.domains && project.domains.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {project.domains.slice(0, 3).map((dom) => (
                              <span
                                key={dom}
                                className="text-[10px] px-1.5 py-0.5 rounded bg-navy-900 border border-blue-electric/20 text-blue-soft"
                              >
                                {dom.replace(/-/g, ' ')}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`status-badge border inline-block ${getStatusBadge(
                          project.status as ProjectStatus,
                        )}`}
                      >
                        {project.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-gray-300 whitespace-nowrap">
                      {project.deadline ? (
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-blue-electric" />
                          <span>{project.deadline}</span>
                        </span>
                      ) : (
                        <span className="text-gray-500">Flexible</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-gray-300">
                      <span className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-blue-soft" />
                        <span>{project.assignedWorkers?.length || 0} team members</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-gray-300">
                      {project.budget ? (
                        <span className="font-mono text-emerald-400">{project.budget}</span>
                      ) : (
                        <span className="text-gray-500">—</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div
                        className="inline-flex items-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => openEditModal(project)}
                          className="p-1.5 rounded-lg bg-navy-800 text-gray-300 hover:text-white hover:bg-navy-700 transition-colors"
                          title="Edit Project"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setProjectToDelete(project);
                            setDeleteModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg bg-red-950/40 text-red-400 hover:text-red-300 hover:bg-red-900/50 transition-colors"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Project Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-fade-in-up">
          <div className="admin-card max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-navy-700">
              <h3 className="text-lg font-bold text-white">
                {editingProject ? 'Edit Project' : 'Create New Project'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="label-text">Project Title *</label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Multidisciplinary E-Commerce Platform"
                  required
                  className="input-field text-xs py-2"
                />
              </div>

              <div>
                <label className="label-text">Description</label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  rows={3}
                  placeholder="Project scope, objectives, technical requirements..."
                  className="textarea-field text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="label-text">Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as ProjectStatus)}
                    className="select-field text-xs py-2"
                  >
                    {PROJECT_STATUSES.map((st) => (
                      <option key={st} value={st} className="bg-navy-900 text-white">
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label-text">Deadline</label>
                  <input
                    type="date"
                    value={formDeadline}
                    onChange={(e) => setFormDeadline(e.target.value)}
                    className="input-field text-xs py-2"
                  />
                </div>

                <div>
                  <label className="label-text">Budget (PKR/USD)</label>
                  <input
                    type="text"
                    value={formBudget}
                    onChange={(e) => setFormBudget(e.target.value)}
                    placeholder="e.g. PKR 150,000"
                    className="input-field text-xs py-2"
                  />
                </div>
              </div>

              {/* Domain Tags Selection */}
              <div>
                <label className="label-text">Select Domains</label>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2 bg-navy-900/60 rounded-xl border border-navy-800">
                  {DOMAIN_OPTIONS.map((d) => {
                    const selected = formDomains.includes(d.value);
                    return (
                      <button
                        key={d.value}
                        type="button"
                        onClick={() => handleDomainToggle(d.value)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                          selected
                            ? 'bg-blue-electric text-white shadow-glow-sm'
                            : 'bg-navy-800 text-gray-300 hover:text-white hover:bg-navy-700'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="label-text">Internal Administrative Notes</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  rows={2}
                  placeholder="Confidential milestones, client agreements..."
                  className="textarea-field text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-navy-700">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="btn-ghost text-xs py-2 px-3"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !formTitle.trim()}
                  className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingProject ? 'Save Changes' : 'Create Project'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && projectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-fade-in-up">
          <div className="admin-card max-w-md w-full border border-red-500/30 space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-bold text-white">Delete Project</h3>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              Are you sure you want to delete <span className="font-semibold text-white">&ldquo;{projectToDelete.title}&rdquo;</span>?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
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
