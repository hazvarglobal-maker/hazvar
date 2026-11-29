import { NextRequest, NextResponse } from 'next/server';
import { findRecord, updateRecord, deleteRecord, now } from '@/lib/githubDb';
import type { Worker } from '@/lib/schemas';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const worker = await findRecord<Worker>('workers.json', id);
  if (!worker) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const { editTokenHash: _, ...safe } = worker;
  return NextResponse.json({ worker: safe });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const worker = await findRecord<Worker>('workers.json', id);
  if (!worker) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Track changes for history
  const changes = [];
  for (const [key, val] of Object.entries(body)) {
    const oldVal = (worker as Record<string, unknown>)[key];
    if (JSON.stringify(oldVal) !== JSON.stringify(val)) {
      changes.push({ field: key, oldValue: oldVal, newValue: val, changedAt: now(), changedBy: 'admin' });
    }
  }

  const updated = await updateRecord<Worker>('workers.json', id, {
    ...body,
    changeHistory: [...(worker.changeHistory ?? []), ...changes],
    updatedAt: now(),
  });

  return NextResponse.json({ worker: updated });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deleted = await deleteRecord<Worker>('workers.json', id);
  if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true });
}
