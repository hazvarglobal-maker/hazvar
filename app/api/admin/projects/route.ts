import { NextRequest, NextResponse } from 'next/server';
import { findAll, appendRecord, generateId, now } from '@/lib/githubDb';
import type { Project } from '@/lib/schemas';

export async function GET() {
  const projects = await findAll<Project>('projects.json');
  return NextResponse.json({ projects });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const project = await appendRecord<Project>('projects.json', {
    ...body,
    id: generateId(),
    createdAt: now(),
    updatedAt: now(),
    status: body.status ?? 'Planning',
    assignedWorkers: body.assignedWorkers ?? [],
    statusHistory: [],
  });
  return NextResponse.json({ project }, { status: 201 });
}
