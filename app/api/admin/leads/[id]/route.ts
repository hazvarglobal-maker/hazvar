import { NextRequest, NextResponse } from 'next/server';
import { findRecord, updateRecord, deleteRecord, now } from '@/lib/githubDb';
import type { Lead } from '@/lib/schemas';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lead = await findRecord<Lead>('leads.json', id);
  if (!lead) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ lead });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const lead = await findRecord<Lead>('leads.json', id);
  if (!lead) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Track status changes
  let statusHistory = lead.statusHistory ?? [];
  if (body.status && body.status !== lead.status) {
    statusHistory = [...statusHistory, { status: body.status, timestamp: now(), changedBy: 'admin' }];
  }

  const updated = await updateRecord<Lead>('leads.json', id, { ...body, statusHistory, updatedAt: now() });
  return NextResponse.json({ lead: updated });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deleted = await deleteRecord<Lead>('leads.json', id);
  if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true });
}
