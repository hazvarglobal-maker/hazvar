'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Briefcase,
  Search,
  LayoutGrid,
  List,
  Filter,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Calendar,
  AlertCircle,
  Building,
  Check,
  ArrowRight,
} from 'lucide-react';
import type { Lead, LeadStatus } from '@/lib/schemas';

const LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Quoted',
  'In Progress',
  'Delivered',
  'Closed',
];

export default function LeadsPage() {
  const router = useRouter();

  // View state
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('kanban');

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  // Data state
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchLeads = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter) params.set('status', statusFilter);
      // For Kanban view, fetch a larger set so all columns are populated
      params.set('page', viewMode === 'kanban' ? '1' : String(page));
      params.set('pageSize', viewMode === 'kanban' ? '200' : String(pageSize));

      const res = await fetch(`/api/admin/leads?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to fetch leads:', err);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page, pageSize, viewMode]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  // Handle Drag & Drop status update
  const handleDrop = async (e: React.DragEvent, targetStatus: LeadStatus) => {
    e.preventDefault();
    const leadId = e.dataTransfer.getData('text/plain') || draggedLeadId;
    if (!leadId) return;

    const currentLead = leads.find((l) => l.id === leadId);
    if (!currentLead || currentLead.status === targetStatus) return;

    // Optimistic update
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status: targetStatus } : l)),
    );

    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: targetStatus }),
      });
      if (res.ok) {
        showToast(`Moved "${currentLead.projectTitle}" to ${targetStatus}`);
      } else {
        fetchLeads(); // Revert on failure
        showToast('Failed to update lead status');
      }
    } catch {
      fetchLeads();
      showToast('Network error while updating status');
    } finally {
      setDraggedLeadId(null);
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'Medium':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'Low':
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default:
        return 'bg-navy-700 text-gray-300 border-navy-600';
    }
  };

  const getStatusBadge = (status: LeadStatus) => {
    switch (status) {
      case 'New':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Contacted':
        return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30';
      case 'Quoted':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'In Progress':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'Delivered':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'Closed':
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default:
        return 'bg-navy-700 text-gray-300 border-navy-600';
    }
  };

  // Filter leads based on priority filter
  const displayedLeads = priorityFilter
    ? leads.filter((l) => l.priority === priorityFilter)
    : leads;

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-blue-electric text-white shadow-glow flex items-center gap-3 text-sm animate-fade-in-up">
          <Check className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header with Table / Kanban View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-navy-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-electric/15 text-blue-glow">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-display font-bold text-white tracking-tight">Project Leads</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-electric/20 text-blue-glow border border-blue-electric/30">
                {total}
              </span>
            </div>
            <p className="text-gray-400 text-xs sm:text-sm mt-0.5">
              Manage client inquiries, project scopes, quotations, and development workflows.
            </p>
          </div>
        </div>

        {/* View Switcher Toggle Buttons */}
        <div className="flex items-center gap-2 bg-navy-900 p-1 rounded-xl border border-navy-800 self-start sm:self-auto">
          <button
            onClick={() => setViewMode('kanban')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              viewMode === 'kanban'
                ? 'bg-blue-electric text-white shadow-glow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Kanban View</span>
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              viewMode === 'table'
                ? 'bg-blue-electric text-white shadow-glow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <List className="w-4 h-4" />
            <span>Table View</span>
          </button>
        </div>
      </div>

      {/* Toolbar / Search Filters */}
      <div className="admin-card space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Search Input */}
          <div className="relative sm:col-span-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search client, title, ref ID..."
              className="input-field pl-9 py-2 text-xs"
            />
          </div>

          {/* Status Filter (Table view only) */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="select-field py-2 text-xs"
            >
              <option value="">All Statuses</option>
              {LEAD_STATUSES.map((st) => (
                <option key={st} value={st} className="bg-navy-900 text-white">
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="select-field py-2 text-xs"
            >
              <option value="">All Priorities</option>
              <option value="High" className="bg-navy-900 text-white">High</option>
              <option value="Medium" className="bg-navy-900 text-white">Medium</option>
              <option value="Low" className="bg-navy-900 text-white">Low</option>
            </select>
          </div>
        </div>

        {(search || statusFilter || priorityFilter) && (
          <div className="flex items-center justify-between pt-2 border-t border-navy-700/60 text-xs">
            <span className="text-gray-400">Filters active</span>
            <button
              onClick={() => {
                setSearch('');
                setStatusFilter('');
                setPriorityFilter('');
              }}
              className="text-blue-soft hover:text-white flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset filters</span>
            </button>
          </div>
        )}
      </div>

      {/* KANBAN VIEW */}
      {viewMode === 'kanban' && (
        <div className="overflow-x-auto pb-4">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 min-w-[1100px]">
            {LEAD_STATUSES.map((status) => {
              const columnLeads = displayedLeads.filter((l) => l.status === status);
              return (
                <div
                  key={status}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                  }}
                  onDrop={(e) => handleDrop(e, status)}
                  className="bg-navy-900/60 border border-navy-800 rounded-2xl p-3 flex flex-col min-h-[500px]"
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-navy-800">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">{status}</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-navy-800 border border-navy-700 text-gray-300">
                      {columnLeads.length}
                    </span>
                  </div>

                  {/* Cards Drop Area */}
                  <div className="space-y-3 flex-1 overflow-y-auto max-h-[70vh] pr-1">
                    {loading ? (
                      <div className="space-y-3">
                        <div className="h-28 skeleton" />
                        <div className="h-28 skeleton" />
                      </div>
                    ) : columnLeads.length === 0 ? (
                      <div className="h-32 border-2 border-dashed border-navy-800/80 rounded-xl flex items-center justify-center text-xs text-gray-500">
                        Drop leads here
                      </div>
                    ) : (
                      columnLeads.map((lead) => (
                        <div
                          key={lead.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('text/plain', lead.id);
                            setDraggedLeadId(lead.id);
                          }}
                          onClick={() => router.push(`/admin/leads/${lead.id}`)}
                          className="p-3.5 rounded-xl bg-navy-800/90 border border-blue-electric/15 hover:border-blue-electric/40 shadow-sm hover:shadow-card cursor-grab active:cursor-grabbing transition-all group"
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${getPriorityBadge(
                                lead.priority || 'Medium',
                              )}`}
                            >
                              {lead.priority || 'Medium'}
                            </span>
                            <span className="text-[10px] text-gray-500 font-mono">
                              {lead.referenceId?.slice(-6) || ''}
                            </span>
                          </div>

                          <h4 className="text-xs font-semibold text-white group-hover:text-blue-glow transition-colors line-clamp-2">
                            {lead.projectTitle}
                          </h4>

                          <p className="text-[11px] text-gray-400 mt-1 truncate">
                            {lead.name} {lead.organization ? `• ${lead.organization}` : ''}
                          </p>

                          <div className="mt-3 pt-2.5 border-t border-navy-700/60 flex items-center justify-between text-[10px] text-gray-500">
                            <span>{new Date(lead.createdAt).toISOString().split('T')[0]}</span>
                            <ArrowRight className="w-3 h-3 text-gray-400 group-hover:text-blue-glow transition-colors" />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="admin-card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-navy-700 bg-navy-900/90 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  <th className="py-3 px-4">Ref ID</th>
                  <th className="py-3 px-4">Client Name</th>
                  <th className="py-3 px-4">Project Title</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-700/60 text-xs">
                {loading ? (
                  [...Array(6)].map((_, i) => (
                    <tr key={i} className="h-14">
                      <td colSpan={6} className="px-4 py-3">
                        <div className="h-6 skeleton w-full" />
                      </td>
                    </tr>
                  ))
                ) : displayedLeads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-gray-400">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Briefcase className="w-8 h-8 text-gray-500 mb-1" />
                        <span className="text-base font-semibold text-gray-300">No leads found</span>
                        <p className="text-xs text-gray-500">
                          Try modifying your search or status filters.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  displayedLeads.map((lead) => (
                    <tr
                      key={lead.id}
                      onClick={() => router.push(`/admin/leads/${lead.id}`)}
                      className="admin-table-row cursor-pointer group"
                    >
                      <td className="py-3.5 px-4 font-mono text-[11px] text-blue-soft">
                        {lead.referenceId}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-white group-hover:text-blue-glow transition-colors">
                        <div>
                          <div>{lead.name}</div>
                          {lead.organization && (
                            <div className="text-[11px] text-gray-400 flex items-center gap-1">
                              <Building className="w-3 h-3 text-gray-500" />
                              <span>{lead.organization}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-gray-300 max-w-[260px] truncate">
                        {lead.projectTitle}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`status-badge border inline-block ${getPriorityBadge(
                            lead.priority || 'Medium',
                          )}`}
                        >
                          {lead.priority || 'Medium'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`status-badge border inline-block ${getStatusBadge(
                            lead.status,
                          )}`}
                        >
                          {lead.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right text-gray-400 whitespace-nowrap">
                        {new Date(lead.createdAt).toISOString().split('T')[0]}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Toolbar */}
          <div className="p-4 border-t border-navy-700/80 bg-navy-900/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
            <div>
              Showing {total === 0 ? 0 : (page - 1) * pageSize + 1} to{' '}
              {Math.min(page * pageSize, total)} of {total} leads
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || loading}
                className="p-1.5 rounded-lg border border-navy-700 bg-navy-800 text-gray-300 hover:text-white disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages || loading}
                className="p-1.5 rounded-lg border border-navy-700 bg-navy-800 text-gray-300 hover:text-white disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
