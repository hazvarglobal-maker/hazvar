import { NextRequest, NextResponse } from 'next/server';
import { findAll, appendRecord, generateId, now } from '@/lib/githubDb';
import type { Lead } from '@/lib/schemas';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const status = searchParams.get('status');
  const search = searchParams.get('search')?.toLowerCase();
  const page = Number(searchParams.get('page') ?? 1);
  const pageSize = Number(searchParams.get('pageSize') ?? 25);

  let leads = await findAll<Lead>('leads.json');

  if (status) leads = leads.filter((l) => l.status === status);
  if (search) {
    leads = leads.filter(
      (l) =>
        l.name.toLowerCase().includes(search) ||
        l.projectTitle.toLowerCase().includes(search) ||
        l.referenceId.toLowerCase().includes(search),
    );
  }

  const total = leads.length;
  const start = (page - 1) * pageSize;
  const paginated = leads.slice(start, start + pageSize);

  return NextResponse.json({ leads: paginated, total, page, pageSize, totalPages: Math.ceil(total / pageSize) });
}
