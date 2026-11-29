import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, getClientIp } from '@/lib/rateLimit';
import { getAdminSession } from '@/lib/session';
import { appendRecord, generateId, now } from '@/lib/githubDb';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const { allowed } = rateLimit(`admin-login:${ip}`, { max: 5, windowMs: 15 * 60 * 1000 });
  if (!allowed) {
    return NextResponse.json({ error: 'Too many login attempts. Try again in 15 minutes.' }, { status: 429 });
  }

  const { password } = await request.json();
  const adminPassword = process.env.ADMIN_PASSWORD ?? '';

  // Compare — works with both plain and bcrypt-hashed passwords
  let valid = false;
  if (adminPassword.startsWith('$2')) {
    valid = await bcrypt.compare(password, adminPassword);
  } else {
    valid = password === adminPassword;
  }

  if (!valid) {
    return NextResponse.json({ error: 'Invalid password.' }, { status: 401 });
  }

  const session = await getAdminSession();
  session.isAdmin = true;
  session.loginAt = now();
  await session.save();

  await appendRecord('activity-log.json', {
    id: generateId(),
    timestamp: now(),
    type: 'admin_login',
    targetType: 'system',
    description: `Admin login from ${ip}`,
  });

  return NextResponse.json({ success: true });
}

export async function DELETE() {
  const session = await getAdminSession();
  session.destroy();
  return NextResponse.json({ success: true });
}
