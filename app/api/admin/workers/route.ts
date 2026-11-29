import { NextRequest, NextResponse } from 'next/server';
import { findAll, updateRecord, deleteRecord, appendRecord, generateId, now } from '@/lib/githubDb';
import type { Worker } from '@/lib/schemas';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const domain = searchParams.get('domain');
  const experience = searchParams.get('experience');
  const status = searchParams.get('status');
  const availability = searchParams.get('availability');
  const search = searchParams.get('search')?.toLowerCase();
  const page = Number(searchParams.get('page') ?? 1);
  const pageSize = Number(searchParams.get('pageSize') ?? 25);

  let workers = await findAll<Worker>('workers.json');

  if (domain) workers = workers.filter((w) => w.primaryDomain === domain || w.additionalDomains.includes(domain));
  if (experience) workers = workers.filter((w) => w.experienceLevel === experience);
  if (status) workers = workers.filter((w) => w.status === status);
  if (availability) workers = workers.filter((w) => w.availability === availability);
  if (search) {
    workers = workers.filter(
      (w) =>
        w.fullName.toLowerCase().includes(search) ||
        w.email.toLowerCase().includes(search) ||
        w.city.toLowerCase().includes(search) ||
        w.primaryDomain.toLowerCase().includes(search),
    );
  }

  const total = workers.length;
  const start = (page - 1) * pageSize;
  const paginated = workers.slice(start, start + pageSize);

  // Strip edit tokens from admin view
  const safe = paginated.map(({ editTokenHash: _, ...w }) => w);

  return NextResponse.json({ workers: safe, total, page, pageSize, totalPages: Math.ceil(total / pageSize) });
}

export async function POST(request: NextRequest) {
  // Admin can manually add a worker
  const body = await request.json();
  const worker = await appendRecord<Worker>('workers.json', {
    ...body,
    id: generateId(),
    createdAt: now(),
    updatedAt: now(),
    status: body.status ?? 'New',
    tags: body.tags ?? [],
    adminNotes: body.adminNotes ?? [],
    assignedProjects: body.assignedProjects ?? [],
    communicationLog: body.communicationLog ?? [],
    changeHistory: body.changeHistory ?? [],
  });
  return NextResponse.json({ worker }, { status: 201 });
}
