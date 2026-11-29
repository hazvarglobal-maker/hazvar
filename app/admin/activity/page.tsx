'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Activity as ActivityIcon,
  Filter,
  Users,
  Briefcase,
  FolderKanban,
  Shield,
  Clock,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Calendar,
} from 'lucide-react';
import type { ActivityLogEntry } from '@/lib/schemas';

const ACTIVITY_TYPES = [
  { label: 'All Event Types', value: 'all' },
  { label: 'Worker Registrations', value: 'worker_registered' },
  { label: 'Worker Updates', value: 'worker_updated' },
  { label: 'Lead Submissions', value: 'lead_submitted' },
  { label: 'Lead Updates', value: 'lead_updated' },
  { label: 'Project Creations', value: 'project_created' },
  { label: 'Project Updates', value: 'project_updated' },
  { label: 'Admin Logins', value: 'admin_login' },
  { label: 'Admin Actions', value: 'admin_action' },
];

export default function ActivityLogPage() {
  const [activities, setActivities] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedType && selectedType !== 'all') {
        params.set('type', selectedType);
      }
      params.set('page', String(page));
      params.set('pageSize', String(pageSize));

      const res = await fetch(`/api/admin/activity?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setActivities(data.activity || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedType, page, pageSize]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const getTypeIcon = (type: string) => {
    if (type.includes('worker')) return <Users className="w-4 h-4 text-blue-glow" />;
    if (type.includes('lead')) return <Briefcase className="w-4 h-4 text-indigo-400" />;
    if (type.includes('project')) return <FolderKanban className="w-4 h-4 text-emerald-400" />;
    if (type.includes('login') || type.includes('admin')) return <Shield className="w-4 h-4 text-amber-400" />;
    return <ActivityIcon className="w-4 h-4 text-gray-400" />;
  };

  const getTypeBadgeClass = (type: string) => {
    if (type.includes('worker')) return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
    if (type.includes('lead')) return 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30';
    if (type.includes('project')) return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    if (type.includes('login') || type.includes('admin')) return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    return 'bg-navy-700 text-gray-300 border-navy-600';
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-navy-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-electric/15 text-blue-glow">
            <ActivityIcon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-display font-bold text-white tracking-tight">Activity Log</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-electric/20 text-blue-glow border border-blue-electric/30">
                {total}
              </span>
            </div>
            <p className="text-gray-400 text-xs sm:text-sm mt-0.5">
              Comprehensive audit trail of registrations, status transitions, and administrative events.
            </p>
          </div>
        </div>

        {/* Filter Dropdown */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <select
            value={selectedType}
            onChange={(e) => {
              setSelectedType(e.target.value);
              setPage(1);
            }}
            className="select-field text-xs py-2 px-3 bg-navy-900"
          >
            {ACTIVITY_TYPES.map((t) => (
              <option key={t.value} value={t.value} className="bg-navy-900 text-white">
                {t.label}
              </option>
            ))}
          </select>

          {selectedType !== 'all' && (
            <button
              onClick={() => {
                setSelectedType('all');
                setPage(1);
              }}
              className="p-2 rounded-lg bg-navy-800 text-gray-400 hover:text-white transition-colors"
              title="Reset filter"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Activity Table */}
      <div className="admin-card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-navy-700 bg-navy-900/90 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Event Type</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-right">Actor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-700/60 text-xs">
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="h-14">
                    <td colSpan={4} className="px-4 py-3">
                      <div className="h-6 skeleton w-full" />
                    </td>
                  </tr>
                ))
              ) : activities.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-16 text-center text-gray-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Clock className="w-8 h-8 text-gray-500 mb-1" />
                      <span className="text-base font-semibold text-gray-300">No events found</span>
                      <p className="text-xs text-gray-500">
                        {selectedType !== 'all'
                          ? 'No events match the selected category.'
                          : 'Platform activities will appear here as registrations occur.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                activities.map((act) => {
                  const date = new Date(act.timestamp);
                  const formattedTime = date.toLocaleTimeString(undefined, {
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                  const formattedDate = date.toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });

                  return (
                    <tr key={act.id} className="admin-table-row">
                      {/* Timestamp */}
                      <td className="py-3.5 px-4 text-gray-300 whitespace-nowrap">
                        <div className="font-mono text-xs text-white">{formattedDate}</div>
                        <div className="text-[11px] text-gray-500">{formattedTime}</div>
                      </td>

                      {/* Event Type Badge */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${getTypeBadgeClass(
                            act.type,
                          )}`}
                        >
                          {getTypeIcon(act.type)}
                          <span>{act.type.replace(/_/g, ' ')}</span>
                        </span>
                      </td>

                      {/* Description */}
                      <td className="py-3.5 px-4 text-white font-medium max-w-lg">
                        {act.description}
                      </td>

                      {/* Actor */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <span className="text-xs text-blue-soft bg-navy-900 border border-blue-electric/20 px-2 py-0.5 rounded font-mono">
                          {act.actorName || act.actorId || 'system'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Toolbar */}
        <div className="p-4 border-t border-navy-700/80 bg-navy-900/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <div>
            Showing {total === 0 ? 0 : (page - 1) * pageSize + 1} to{' '}
            {Math.min(page * pageSize, total)} of {total} activity records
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
    </div>
  );
}
