import { NextRequest, NextResponse } from 'next/server';
import { WorkerRegistrationSchema } from '@/lib/schemas';
import { appendRecord, generateEditToken, hashToken, now, generateId } from '@/lib/githubDb';
import { rateLimit, getClientIp } from '@/lib/rateLimit';
import { processUploadedFile } from '@/lib/fileUpload';
import type { Worker } from '@/lib/schemas';

const MIN_FORM_FILL_TIME_MS = 3000; // Bot trap: form must be filled for at least 3s

export async function POST(request: NextRequest) {
  try {
    // Rate limiting: 5 submissions per hour per IP
    const ip = getClientIp(request);
    const { allowed } = rateLimit(`worker-register:${ip}`, { max: 5, windowMs: 60 * 60 * 1000 });
    if (!allowed) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const contentType = request.headers.get('content-type') ?? '';
    let body: Record<string, unknown>;
    let cvFile: File | null = null;
    let portfolioFile: File | null = null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const rawBody: Record<string, unknown> = {};

      for (const [key, value] of formData.entries()) {
        if (value instanceof File) {
          if (key === 'cv') cvFile = value.size > 0 ? value : null;
          else if (key === 'portfolioFile') portfolioFile = value.size > 0 ? value : null;
        } else {
          // Handle arrays (multi-select fields)
          if (['additionalDomains', 'subfields', 'technicalSkills', 'softwareTools'].includes(key)) {
            const existing = rawBody[key];
            if (Array.isArray(existing)) {
              (existing as string[]).push(value as string);
            } else if (existing !== undefined) {
              rawBody[key] = [existing as string, value as string];
            } else {
              rawBody[key] = [value as string];
            }
          } else {
            rawBody[key] = value;
          }
        }
      }
      body = rawBody;
    } else {
      body = await request.json();
    }

    // Honeypot check
    if (body.honeypot) {
      return NextResponse.json({ error: 'Invalid submission.' }, { status: 400 });
    }

    // Time-trap check
    const formStartTime = Number(body.formStartTime ?? 0);
    if (formStartTime && Date.now() - formStartTime < MIN_FORM_FILL_TIME_MS) {
      return NextResponse.json({ error: 'Submission too fast. Please fill the form properly.' }, { status: 400 });
    }

    // Parse booleans, numbers, and arrays from form strings
    const parsed = {
      ...body,
      consentGiven: body.consentGiven === 'true' || body.consentGiven === true ? true : undefined,
      formStartTime: body.formStartTime ? Number(body.formStartTime) : undefined,
      additionalDomains: Array.isArray(body.additionalDomains) ? body.additionalDomains : (body.additionalDomains ? [body.additionalDomains] : []),
      subfields: Array.isArray(body.subfields) ? body.subfields : (body.subfields ? [body.subfields] : []),
      technicalSkills: Array.isArray(body.technicalSkills) ? body.technicalSkills : (body.technicalSkills ? [body.technicalSkills] : []),
      softwareTools: Array.isArray(body.softwareTools) ? body.softwareTools : (body.softwareTools ? [body.softwareTools] : []),
      // Clean empty optional strings so Zod doesn't try to validate them as URLs etc.
      portfolioLink: body.portfolioLink || '',
      university: body.university || undefined,
      degree: body.degree || undefined,
      department: body.department || undefined,
      currentSemester: body.currentSemester || undefined,
      graduationYear: body.graduationYear || undefined,
      specialization: body.specialization || undefined,
      previousProjects: body.previousProjects || undefined,
      expectedCharges: body.expectedCharges || undefined,
      shortIntro: body.shortIntro || undefined,
    };

    const validation = WorkerRegistrationSchema.safeParse(parsed);
    if (!validation.success) {
      console.error('Worker validation errors:', JSON.stringify(validation.error.flatten(), null, 2));
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten() },
        { status: 422 },
      );
    }

    const data = validation.data;

    // Duplicate check
    const { findAll } = await import('@/lib/githubDb');
    const existing = await findAll<Worker>('workers.json');
    const duplicate = existing.find(
      (w) => w.email.toLowerCase() === data.email.toLowerCase() || w.whatsapp === data.whatsapp,
    );
    if (duplicate) {
      return NextResponse.json(
        { error: 'An account with this email or WhatsApp number already exists.' },
        { status: 409 },
      );
    }

    // Generate edit token
    const editToken = generateEditToken();
    const editTokenHash = hashToken(editToken);
    const recordId = generateId();

    // Handle file uploads
    let cvPath: string | undefined;
    let portfolioFilePath: string | undefined;

    if (cvFile) {
      const result = await processUploadedFile(cvFile, recordId, 'cv');
      if (result.error) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      cvPath = result.path;
    }

    if (portfolioFile) {
      const result = await processUploadedFile(portfolioFile, recordId, 'portfolio');
      if (result.error) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      portfolioFilePath = result.path;
    }

    // Build the record
    const { honeypot, formStartTime: _fst, ...workerData } = data;
    const workerRecord = await appendRecord<Worker>('workers.json', {
      id: recordId,
      createdAt: now(),
      updatedAt: now(),
      ...workerData,
      consentGiven: true,
      cvPath,
      portfolioFilePath,
      consentTimestamp: now(),
      editTokenHash,
      status: 'New',
      tags: [],
      adminNotes: [],
      assignedProjects: [],
      communicationLog: [],
      changeHistory: [],
      additionalDomains: data.additionalDomains ?? [],
      subfields: data.subfields ?? [],
      technicalSkills: data.technicalSkills ?? [],
      softwareTools: data.softwareTools ?? [],
    });

    // Log activity
    await appendRecord('activity-log.json', {
      id: generateId(),
      timestamp: now(),
      type: 'worker_registered',
      targetId: workerRecord.id,
      targetType: 'worker',
      description: `New worker registered: ${data.fullName}`,
      metadata: { email: data.email, primaryDomain: data.primaryDomain },
    });

    return NextResponse.json(
      {
        success: true,
        id: workerRecord.id,
        editToken,
        message: 'Registration successful! Save your edit token to update your profile later.',
      },
      { status: 201 },
    );
  } catch (err) {
    console.error('Worker registration error:', err);
    return NextResponse.json({ error: 'Internal server error. Please try again.' }, { status: 500 });
  }
}
