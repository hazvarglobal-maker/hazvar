'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  Search,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  Calendar,
  Mail,
  MapPin,
  ExternalLink,
  RotateCcw,
  UserPlus,
} from 'lucide-react';
import { DOMAIN_OPTIONS } from '@/lib/domains';
import type { Worker, WorkerStatus } from '@/lib/schemas';

const STATUS_OPTIONS: WorkerStatus[] = [
  'New',
  'Under Review',
  'Shortlisted',
  'Approved',
  'Active',
  'On Hold',
  'Rejected',
];

const EXPERIENCE_OPTIONS = ['Beginner', 'Intermediate', 'Experienced'];
const AVAILABILITY_OPTIONS = ['Part-time', 'Full-time', 'Project-based'];

export default function WorkersPage() {
  const router = useRouter();

  // Filter & pagination state
  const [search, setSearch] = useState('');
  const [domain, setDomain] = useState('');
  const [experience, setExperience] = useState('');
  const [status, setStatus] = useState('');
  const [availability, setAvailability] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  // Data state
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchWorkers = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (domain) params.set('domain', domain);
      if (experience) params.set('experience', experience);
      if (status) params.set('status', status);
      if (availability) params.set('availability', availability);
      params.set('page', String(page));
      params.set('pageSize', String(pageSize));

      const res = await fetch(`/api/admin/workers?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setWorkers(data.workers || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to fetch workers:', err);
    } finally {
      setLoading(false);
    }
  }, [search, domain, experience, status, availability, page, pageSize]);

  useEffect(() => {
    fetchWorkers();
  }, [fetchWorkers]);

  const handleClearFilters = () => {
    setSearch('');
    setDomain('');
    setExperience('');
    setStatus('');
    setAvailability('');
    setPage(1);
  };

  const hasActiveFilters = Boolean(search || domain || experience || status || availability);

  // Status badge styling
  const getStatusBadge = (st: WorkerStatus) => {
    switch (st) {
      case 'New':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Under Review':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'Shortlisted':
        return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30';
      case 'Approved':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'Active':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'On Hold':
        return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'Rejected':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-navy-700 text-gray-300 border-navy-600';
    }
  };

  // Export handlers
  const handleExportCSV = () => {
    if (workers.length === 0) return;
    const headers = ['Full Name', 'Email', 'WhatsApp', 'Primary Domain', 'Experience Level', 'Availability', 'Status', 'City', 'Created Date'];
    const rows = workers.map((w) => [
      `"${w.fullName.replace(/"/g, '""')}"`,
      `"${w.email.replace(/"/g, '""')}"`,
      `"${w.whatsapp || ''}"`,
      `"${w.primaryDomain || ''}"`,
      `"${w.experienceLevel || ''}"`,
      `"${w.availability || ''}"`,
      `"${w.status || ''}"`,
      `"${w.city || ''}"`,
      `"${new Date(w.createdAt).toISOString().split('T')[0]}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `hazvar-workers-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportJSON = () => {
    if (workers.length === 0) return;
    const blob = new Blob([JSON.stringify(workers, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `hazvar-workers-${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-navy-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-electric/15 text-blue-glow">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-display font-bold text-white tracking-tight">Workers</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-electric/20 text-blue-glow border border-blue-electric/30">
                {total}
              </span>
            </div>
            <p className="text-gray-400 text-xs sm:text-sm mt-0.5">
              Review, filter, and manage talent registered across multidisciplinary domains.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
            title="Export currently filtered workers to CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
          <button
            onClick={handleExportJSON}
            className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
            title="Export currently filtered workers to JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="admin-card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Input */}
          <div className="relative lg:col-span-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, city..."
              className="input-field pl-9 py-2 text-xs"
            />
          </div>

          {/* Domain Dropdown */}
          <div>
            <select
              value={domain}
              onChange={(e) => {
                setDomain(e.target.value);
                setPage(1);
              }}
              className="select-field py-2 text-xs"
            >
              <option value="">All Domains</option>
              {DOMAIN_OPTIONS.map((d) => (
                <option key={d.value} value={d.value} className="bg-navy-900 text-white">
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          {/* Experience Level Dropdown */}
          <div>
            <select
              value={experience}
              onChange={(e) => {
                setExperience(e.target.value);
                setPage(1);
              }}
              className="select-field py-2 text-xs"
            >
              <option value="">All Experience</option>
              {EXPERIENCE_OPTIONS.map((exp) => (
                <option key={exp} value={exp} className="bg-navy-900 text-white">
                  {exp}
                </option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="select-field py-2 text-xs"
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st} className="bg-navy-900 text-white">
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Availability Dropdown */}
          <div>
            <select
              value={availability}
              onChange={(e) => {
                setAvailability(e.target.value);
                setPage(1);
              }}
              className="select-field py-2 text-xs"
            >
              <option value="">All Availabilities</option>
              {AVAILABILITY_OPTIONS.map((avail) => (
                <option key={avail} value={avail} className="bg-navy-900 text-white">
                  {avail}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Clear Filters Indicator */}
        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-2 border-t border-navy-700/60 text-xs">
            <span className="text-gray-400">Filters applied</span>
            <button
              onClick={handleClearFilters}
              className="text-blue-soft hover:text-white flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset all filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Workers Table Container */}
      <div className="admin-card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-navy-700 bg-navy-900/90 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Domain</th>
                <th className="py-3 px-4">Experience</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">City</th>
                <th className="py-3 px-4 text-right">Registered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-700/60 text-xs">
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="h-14">
                    <td colSpan={7} className="px-4 py-3">
                      <div className="h-6 skeleton w-full" />
                    </td>
                  </tr>
                ))
              ) : workers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-gray-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Users className="w-8 h-8 text-gray-500 mb-1" />
                      <span className="text-base font-semibold text-gray-300">No workers found</span>
                      <p className="text-xs text-gray-500 max-w-sm">
                        Try clearing or modifying your filter criteria to discover registered talent.
                      </p>
                      {hasActiveFilters && (
                        <button
                          onClick={handleClearFilters}
                          className="btn-secondary mt-3 text-xs py-1.5 px-3"
                        >
                          Clear Filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                workers.map((worker) => (
                  <tr
                    key={worker.id}
                    onClick={() => router.push(`/admin/workers/${worker.id}`)}
                    className="admin-table-row cursor-pointer group"
                  >
                    {/* Name */}
                    <td className="py-3.5 px-4 font-medium text-white group-hover:text-blue-glow transition-colors">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-navy-700 border border-blue-electric/20 flex items-center justify-center font-bold text-xs text-blue-soft">
                          {worker.fullName.charAt(0).toUpperCase()}
                        </div>
                        <span className="truncate max-w-[160px]">{worker.fullName}</span>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="py-3.5 px-4 text-gray-300">
                      <span className="truncate block max-w-[180px]">{worker.email}</span>
                    </td>

                    {/* Domain */}
                    <td className="py-3.5 px-4 text-blue-soft">
                      <span className="px-2 py-0.5 rounded-full bg-navy-900 border border-blue-electric/20 text-[11px] font-medium whitespace-nowrap">
                        {worker.primaryDomain.replace(/-/g, ' ')}
                      </span>
                    </td>

                    {/* Experience */}
                    <td className="py-3.5 px-4 text-gray-300">
                      <span>{worker.experienceLevel}</span>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`status-badge border inline-block ${getStatusBadge(
                          worker.status,
                        )}`}
                      >
                        {worker.status}
                      </span>
                    </td>

                    {/* City */}
                    <td className="py-3.5 px-4 text-gray-400">
                      <span>{worker.city}</span>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 text-right text-gray-400 whitespace-nowrap">
                      {new Date(worker.createdAt).toISOString().split('T')[0]}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination & Page Size Toolbar */}
        <div className="p-4 border-t border-navy-700/80 bg-navy-900/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <div className="flex items-center gap-3">
            <span>
              Showing {total === 0 ? 0 : (page - 1) * pageSize + 1} to{' '}
              {Math.min(page * pageSize, total)} of {total} workers
            </span>
            <div className="h-3 w-px bg-navy-700" />
            <div className="flex items-center gap-1.5">
              <span>Per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="bg-navy-800 border border-navy-700 text-white rounded px-2 py-1 text-xs outline-none cursor-pointer"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || loading}
              className="p-1.5 rounded-lg border border-navy-700 bg-navy-800 text-gray-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || loading}
              className="p-1.5 rounded-lg border border-navy-700 bg-navy-800 text-gray-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
