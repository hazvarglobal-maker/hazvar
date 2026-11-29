import { NextRequest, NextResponse } from 'next/server';
import { LeadSubmissionSchema } from '@/lib/schemas';
import { appendRecord, generateId, now } from '@/lib/githubDb';
import { rateLimit, getClientIp } from '@/lib/rateLimit';
import { processUploadedFile } from '@/lib/fileUpload';
import type { Lead } from '@/lib/schemas';

function generateReferenceId(): string {
  const prefix = 'HVL';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const { allowed } = rateLimit(`lead-submit:${ip}`, { max: 3, windowMs: 60 * 60 * 1000 });
    if (!allowed) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const contentType = request.headers.get('content-type') ?? '';
    let body: Record<string, unknown>;
    const attachmentFiles: File[] = [];

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const rawBody: Record<string, unknown> = {};

      for (const [key, value] of formData.entries()) {
        if (value instanceof File) {
          if (key === 'attachments' && value.size > 0) attachmentFiles.push(value);
        } else {
          if (key === 'domains') {
            const existing = rawBody[key];
            if (Array.isArray(existing)) (existing as string[]).push(value as string);
            else if (existing !== undefined) rawBody[key] = [existing as string, value as string];
            else rawBody[key] = [value as string];
          } else {
            rawBody[key] = value;
          }
        }
      }
      body = rawBody;
    } else {
      body = await request.json();
    }

    if (body.honeypot) return NextResponse.json({ error: 'Invalid submission.' }, { status: 400 });

    const parsed = {
      ...body,
      consentGiven: body.consentGiven === 'true' || body.consentGiven === true ? true : undefined,
      formStartTime: body.formStartTime ? Number(body.formStartTime) : undefined,
      domains: Array.isArray(body.domains) ? body.domains : (body.domains ? [body.domains] : []),
    };

    const validation = LeadSubmissionSchema.safeParse(parsed);
    if (!validation.success) {
      console.error('Lead validation errors:', JSON.stringify(validation.error.flatten(), null, 2));
      return NextResponse.json({ error: 'Validation failed', details: validation.error.flatten() }, { status: 422 });
    }

    const { honeypot, formStartTime, ...leadData } = validation.data;
    const data = validation.data;
    const recordId = generateId();

    // Handle attachments
    const attachmentPaths: string[] = [];
    for (const file of attachmentFiles.slice(0, 3)) {
      const result = await processUploadedFile(file, recordId, `attachment-${attachmentPaths.length}`);
      if (!result.error) attachmentPaths.push(result.path);
    }

    const referenceId = generateReferenceId();

    const lead = await appendRecord<Lead>('leads.json', {
      id: recordId,
      createdAt: now(),
      updatedAt: now(),
      referenceId,
      ...leadData,
      consentGiven: true,
      attachments: attachmentPaths,
      consentTimestamp: now(),
      status: 'New',
      adminNotes: [],
      statusHistory: [],
      assignedWorkers: [],
      domains: data.domains,
    });

    await appendRecord('activity-log.json', {
      id: generateId(),
      timestamp: now(),
      type: 'lead_submitted',
      targetId: lead.id,
      targetType: 'lead',
      description: `New project submitted: ${data.projectTitle} by ${data.name}`,
      metadata: { referenceId, domains: data.domains },
    });

    return NextResponse.json({ success: true, id: lead.id, referenceId }, { status: 201 });
  } catch (err) {
    console.error('Lead submission error:', err);
    return NextResponse.json({ error: 'Internal server error. Please try again.' }, { status: 500 });
  }
}
