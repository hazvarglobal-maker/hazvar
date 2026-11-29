import { NextRequest, NextResponse } from 'next/server';
import { findRecord } from '@/lib/githubDb';
import { hashToken } from '@/lib/githubDb';
import type { Worker } from '@/lib/schemas';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = request.nextUrl.searchParams.get('token');

  if (!token) {
    return NextResponse.json({ error: 'Edit token required' }, { status: 401 });
  }

  const worker = await findRecord<Worker>('workers.json', id);
  if (!worker) {
    return NextResponse.json({ error: 'Worker not found' }, { status: 404 });
  }

  const tokenHash = hashToken(token);
  if (worker.editTokenHash !== tokenHash) {
    return NextResponse.json({ error: 'Invalid edit token' }, { status: 403 });
  }

  // Return worker without sensitive admin fields
  const { editTokenHash: _, ...safeWorker } = worker;
  return NextResponse.json({ worker: safeWorker });
}
