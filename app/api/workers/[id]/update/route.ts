import { NextRequest, NextResponse } from 'next/server';
import { findRecord, updateRecord, hashToken, now } from '@/lib/githubDb';
import type { Worker } from '@/lib/schemas';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = request.nextUrl.searchParams.get('token');

  if (!token) return NextResponse.json({ error: 'Token required' }, { status: 401 });

  const worker = await findRecord<Worker>('workers.json', id);
  if (!worker) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (worker.editTokenHash !== hashToken(token)) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 403 });
  }

  const body = await request.json();

  // Only allow personal/education/professional/collaboration fields — not admin fields
  const allowed = [
    'fullName', 'city', 'country', 'university', 'degree', 'department',
    'currentSemester', 'graduationYear', 'primaryDomain', 'additionalDomains',
    'subfields', 'specialization', 'technicalSkills', 'softwareTools',
    'experienceLevel', 'previousProjects', 'portfolioLink',
    'availability', 'workArrangement', 'expectedCharges', 'shortIntro',
  ];

  const patch: Partial<Worker> = {};
  for (const key of allowed) {
    if (key in body) (patch as Record<string, unknown>)[key] = body[key];
  }

  const updated = await updateRecord<Worker>('workers.json', id, {
    ...patch,
    updatedAt: now(),
  });

  return NextResponse.json({ success: true, worker: updated });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = request.nextUrl.searchParams.get('token');

  if (!token) return NextResponse.json({ error: 'Token required' }, { status: 401 });

  const worker = await findRecord<Worker>('workers.json', id);
  if (!worker) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (worker.editTokenHash !== hashToken(token)) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 403 });
  }

  await updateRecord<Worker>('workers.json', id, { deletedAt: now() } as Partial<Worker>);

  return NextResponse.json({ success: true, message: 'Your data has been deleted.' });
}
