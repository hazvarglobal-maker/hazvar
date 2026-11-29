import { NextRequest, NextResponse } from 'next/server';
import { findRecord, updateRecord, deleteRecord, now } from '@/lib/githubDb';
import type { Project } from '@/lib/schemas';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await findRecord<Project>('projects.json', id);
  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ project });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const project = await findRecord<Project>('projects.json', id);
  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  let statusHistory = project.statusHistory ?? [];
  if (body.status && body.status !== project.status) {
    statusHistory = [...statusHistory, { status: body.status, timestamp: now(), changedBy: 'admin' }];
  }

  const updated = await updateRecord<Project>('projects.json', id, { ...body, statusHistory, updatedAt: now() });
  return NextResponse.json({ project: updated });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deleted = await deleteRecord<Project>('projects.json', id);
  if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true });
}
