import { NextRequest, NextResponse } from 'next/server';
import { readJson } from '@/lib/githubDb';
import type { ActivityLogEntry, Worker, Lead, Project } from '@/lib/schemas';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const type = searchParams.get('type');
  const page = Number(searchParams.get('page') ?? 1);
  const pageSize = Number(searchParams.get('pageSize') ?? 25);

  let logs: ActivityLogEntry[] = [];
  try {
    logs = await readJson<ActivityLogEntry[]>('activity-log.json');
    if (!Array.isArray(logs)) logs = [];
  } catch {
    logs = [];
  }

  // If logs are empty, synthesize activities from workers, leads, and projects
  if (logs.length === 0) {
    try {
      const [workers, leads, projects] = await Promise.all([
        readJson<Worker[]>('workers.json').catch(() => []),
        readJson<Lead[]>('leads.json').catch(() => []),
        readJson<Project[]>('projects.json').catch(() => []),
      ]);

      const synthetic: ActivityLogEntry[] = [];

      (workers || []).forEach((w) => {
        if (!w.deletedAt) {
          synthetic.push({
            id: `w-${w.id}`,
            timestamp: w.createdAt,
            type: 'worker_registered',
            targetId: w.id,
            targetType: 'worker',
            description: `Worker registered: ${w.fullName} (${w.primaryDomain})`,
            actorName: w.fullName,
          });
        }
      });

      (leads || []).forEach((l) => {
        if (!l.deletedAt) {
          synthetic.push({
            id: `l-${l.id}`,
            timestamp: l.createdAt,
            type: 'lead_submitted',
            targetId: l.id,
            targetType: 'lead',
            description: `Project submitted: "${l.projectTitle}" by ${l.name}`,
            actorName: l.name,
          });
        }
      });

      (projects || []).forEach((p) => {
        if (!p.deletedAt) {
          synthetic.push({
            id: `p-${p.id}`,
            timestamp: p.createdAt,
            type: 'project_created',
            targetId: p.id,
            targetType: 'project',
            description: `Project created: "${p.title}"`,
            actorName: 'admin',
          });
        }
      });

      logs = synthetic;
    } catch {
      logs = [];
    }
  }

  if (type && type !== 'all') {
    logs = logs.filter((l) => l.type === type);
  }

  logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const total = logs.length;
  const start = (page - 1) * pageSize;
  const paginated = logs.slice(start, start + pageSize);

  return NextResponse.json({
    activity: paginated,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize) || 1,
  });
}
